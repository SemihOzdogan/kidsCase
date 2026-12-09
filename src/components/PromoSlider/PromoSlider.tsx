import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Image,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  useWindowDimensions,
  View,
} from 'react-native';
import { useAppTheme } from '../../hooks/useAppTheme';
import { ms } from '../../layout';
import { Text } from '../AppText';
import { Icon } from '../Icon';
import { PromoGradient } from './PromoGradient';
import { PromoIllustration } from './PromoIllustration';
import type { PromoSlide } from './slides';
import { createPromoSliderStyles } from './styles';

const slide1Icon = require('../../assets/images/slide1.png');

type PromoSliderProps = {
  slides: PromoSlide[];
  sideInset?: number;
  /** When true, auto-advance stays paused (e.g. while a detail modal is open). */
  paused?: boolean;
  onPressSlide?: (slide: PromoSlide) => void;
};

export function PromoSlider({
  slides,
  sideInset = 7,
  paused = false,
  onPressSlide,
}: PromoSliderProps) {
  const { width: windowWidth } = useWindowDimensions();
  const { colors } = useAppTheme();
  const inset = ms(sideInset, 0.5, windowWidth);
  const slideGap = ms(12, 0.5, windowWidth);
  const styles = useMemo(
    () => createPromoSliderStyles(windowWidth, colors),
    [windowWidth, colors],
  );

  const [promoIndex, setPromoIndex] = useState(0);
  const [promoWidth, setPromoWidth] = useState(0);
  const [promoPaused, setPromoPaused] = useState(false);
  const promoScrollRef = useRef<React.ElementRef<typeof ScrollView>>(null);
  const wrapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const slideCount = slides.length;
  const canLoop = slideCount > 1;
  const loopIndexRef = useRef(canLoop ? 1 : 0);
  const pageStride = promoWidth > 0 ? promoWidth + slideGap : 0;

  const loopSlides = useMemo(() => {
    if (!canLoop) {
      return slides.map((slide, index) => ({
        slide,
        key: slide.id,
        realIndex: index,
      }));
    }

    return [
      {
        slide: slides[slideCount - 1],
        key: `${slides[slideCount - 1].id}-clone-start`,
        realIndex: slideCount - 1,
      },
      ...slides.map((slide, index) => ({
        slide,
        key: slide.id,
        realIndex: index,
      })),
      {
        slide: slides[0],
        key: `${slides[0].id}-clone-end`,
        realIndex: 0,
      },
    ];
  }, [canLoop, slideCount, slides]);

  function clearWrapTimer() {
    if (wrapTimerRef.current != null) {
      clearTimeout(wrapTimerRef.current);
      wrapTimerRef.current = null;
    }
  }

  function scrollToLoopIndex(index: number, animated: boolean) {
    if (pageStride <= 0) {
      return;
    }
    promoScrollRef.current?.scrollTo({
      x: index * pageStride,
      animated,
    });
  }

  function normalizeLoopIndex(index: number) {
    if (!canLoop) {
      return Math.max(0, Math.min(index, slideCount - 1));
    }

    if (index <= 0) {
      return slideCount;
    }
    if (index >= slideCount + 1) {
      return 1;
    }
    return index;
  }

  function applyLoopIndex(index: number, jumpIfClone: boolean) {
    const needsJump =
      canLoop && jumpIfClone && (index <= 0 || index >= slideCount + 1);
    const normalized = normalizeLoopIndex(index);

    if (needsJump) {
      scrollToLoopIndex(normalized, false);
    }

    loopIndexRef.current = normalized;
    setPromoIndex(canLoop ? normalized - 1 : normalized);
  }

  function onPromoScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
    if (pageStride <= 0 || slideCount === 0) {
      return;
    }
    const nextLoopIndex = Math.round(
      event.nativeEvent.contentOffset.x / pageStride,
    );
    applyLoopIndex(nextLoopIndex, true);
  }

  useEffect(() => {
    return () => clearWrapTimer();
  }, []);

  useEffect(() => {
    if (paused || promoPaused || pageStride <= 0 || !canLoop) {
      return;
    }

    const timer = setInterval(() => {
      clearWrapTimer();
      const nextLoopIndex = loopIndexRef.current + 1;
      const realIndex = (nextLoopIndex - 1) % slideCount;
      setPromoIndex(realIndex);
      loopIndexRef.current = nextLoopIndex;
      scrollToLoopIndex(nextLoopIndex, true);

      if (nextLoopIndex >= slideCount + 1) {
        wrapTimerRef.current = setTimeout(() => {
          applyLoopIndex(nextLoopIndex, true);
        }, 350);
      }
    }, 5000);

    return () => {
      clearInterval(timer);
      clearWrapTimer();
    };
  }, [canLoop, paused, promoPaused, pageStride, slideCount]);

  if (slideCount === 0) {
    return null;
  }

  return (
    <>
      <View
        style={[styles.slider, { marginHorizontal: inset }]}
        onLayout={event => {
          const nextWidth = event.nativeEvent.layout.width;
          if (nextWidth > 0 && Math.abs(nextWidth - promoWidth) > 1) {
            setPromoWidth(nextWidth);
            const nextLoopIndex = canLoop ? promoIndex + 1 : promoIndex;
            loopIndexRef.current = nextLoopIndex;
            requestAnimationFrame(() => {
              promoScrollRef.current?.scrollTo({
                x: nextLoopIndex * (nextWidth + slideGap),
                animated: false,
              });
            });
          }
        }}
      >
        <ScrollView
          ref={promoScrollRef}
          horizontal
          nestedScrollEnabled
          showsHorizontalScrollIndicator={false}
          decelerationRate="fast"
          snapToInterval={pageStride || undefined}
          snapToAlignment="start"
          disableIntervalMomentum
          onScrollBeginDrag={() => {
            clearWrapTimer();
            setPromoPaused(true);
          }}
          onMomentumScrollEnd={event => {
            onPromoScroll(event);
            setPromoPaused(false);
          }}
          onScrollEndDrag={event => {
            onPromoScroll(event);
            if (
              event.nativeEvent.velocity == null ||
              Math.abs(event.nativeEvent.velocity.x) < 0.05
            ) {
              setPromoPaused(false);
            }
          }}
          scrollEventThrottle={16}
        >
          {loopSlides.map((item, index) => (
            <Pressable
              key={item.key}
              accessibilityRole="button"
              accessibilityLabel={`${item.slide.title}. ${item.slide.description}`}
              onPress={() => onPressSlide?.(item.slide)}
              style={[
                styles.card,
                {
                  width: promoWidth || windowWidth,
                  marginRight: index < loopSlides.length - 1 ? slideGap : 0,
                },
              ]}
            >
              <PromoGradient />
              <View style={styles.content}>
                <View style={styles.artWrap}>
                  <PromoIllustration style={styles.art} />
                </View>
                <View style={styles.copy}>
                  <View style={styles.eyebrowRow}>
                    <Image
                      source={slide1Icon}
                      style={styles.eyebrowIcon}
                      resizeMode="contain"
                      accessibilityIgnoresInvertColors
                    />
                    <Text style={styles.eyebrow} numberOfLines={1}>
                      {item.slide.eyebrow}
                    </Text>
                  </View>
                  <Text style={styles.title} numberOfLines={2}>
                    {item.slide.title}
                  </Text>
                  <Text style={styles.description} numberOfLines={3}>
                    {item.slide.description}
                  </Text>
                </View>
                <View style={styles.arrow} pointerEvents="none">
                  <Icon name="arrow-forward" size={18} color={colors.ink} />
                </View>
              </View>
            </Pressable>
          ))}
        </ScrollView>
      </View>
      <View style={styles.dots}>
        {slides.map((slide, index) => (
          <View
            key={slide.id}
            style={[styles.dot, index === promoIndex && styles.activeDot]}
          />
        ))}
      </View>
    </>
  );
}
