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
  const styles = useMemo(
    () => createPromoSliderStyles(windowWidth, colors),
    [windowWidth, colors],
  );

  const [promoIndex, setPromoIndex] = useState(0);
  const [promoWidth, setPromoWidth] = useState(0);
  const [promoPaused, setPromoPaused] = useState(false);
  const promoScrollRef = useRef<React.ElementRef<typeof ScrollView>>(null);
  const promoIndexRef = useRef(0);
  const slideCount = slides.length;

  function onPromoScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
    if (promoWidth <= 0 || slideCount === 0) {
      return;
    }
    const nextIndex = Math.round(
      event.nativeEvent.contentOffset.x / promoWidth,
    );
    const clamped = Math.max(0, Math.min(nextIndex, slideCount - 1));
    promoIndexRef.current = clamped;
    setPromoIndex(clamped);
  }

  useEffect(() => {
    if (paused || promoPaused || promoWidth <= 0 || slideCount === 0) {
      return;
    }

    const timer = setInterval(() => {
      const nextIndex = (promoIndexRef.current + 1) % slideCount;
      promoIndexRef.current = nextIndex;
      setPromoIndex(nextIndex);
      promoScrollRef.current?.scrollTo({
        x: nextIndex * promoWidth,
        animated: true,
      });
    }, 5000);

    return () => clearInterval(timer);
  }, [paused, promoPaused, promoWidth, slideCount]);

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
            promoScrollRef.current?.scrollTo({
              x: promoIndexRef.current * nextWidth,
              animated: false,
            });
          }
        }}
      >
        <ScrollView
          ref={promoScrollRef}
          horizontal
          pagingEnabled
          nestedScrollEnabled
          showsHorizontalScrollIndicator={false}
          decelerationRate="fast"
          onScrollBeginDrag={() => setPromoPaused(true)}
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
          {slides.map(slide => (
            <Pressable
              key={slide.id}
              accessibilityRole="button"
              accessibilityLabel={`${slide.title}. ${slide.description}`}
              onPress={() => onPressSlide?.(slide)}
              style={[styles.card, { width: promoWidth || windowWidth }]}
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
                      {slide.eyebrow}
                    </Text>
                  </View>
                  <Text style={styles.title} numberOfLines={2}>
                    {slide.title}
                  </Text>
                  <Text style={styles.description} numberOfLines={3}>
                    {slide.description}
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
