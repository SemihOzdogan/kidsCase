import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  useWindowDimensions,
  View,
} from 'react-native';
import { Text } from '../AppText';
import { ms } from '../../layout';
import { PromoGradient } from './PromoGradient';
import { PromoIllustration } from './PromoIllustration';
import { PROMO_SLIDES } from './slides';
import { createPromoSliderStyles } from './styles';

type PromoSliderProps = {
  sideInset?: number;
  onPressSlide?: () => void;
};

export function PromoSlider({
  sideInset = 7,
  onPressSlide,
}: PromoSliderProps) {
  const { width: windowWidth } = useWindowDimensions();
  const inset = ms(sideInset, 0.5, windowWidth);
  const styles = useMemo(
    () => createPromoSliderStyles(windowWidth),
    [windowWidth],
  );

  const [promoIndex, setPromoIndex] = useState(0);
  const [promoWidth, setPromoWidth] = useState(0);
  const [promoPaused, setPromoPaused] = useState(false);
  const promoScrollRef = useRef<React.ElementRef<typeof ScrollView>>(null);
  const promoIndexRef = useRef(0);

  function onPromoScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
    if (promoWidth <= 0) {
      return;
    }
    const nextIndex = Math.round(
      event.nativeEvent.contentOffset.x / promoWidth,
    );
    const clamped = Math.max(0, Math.min(nextIndex, PROMO_SLIDES.length - 1));
    promoIndexRef.current = clamped;
    setPromoIndex(clamped);
  }

  useEffect(() => {
    if (promoPaused || promoWidth <= 0) {
      return;
    }

    const timer = setInterval(() => {
      const nextIndex = (promoIndexRef.current + 1) % PROMO_SLIDES.length;
      promoIndexRef.current = nextIndex;
      setPromoIndex(nextIndex);
      promoScrollRef.current?.scrollTo({
        x: nextIndex * promoWidth,
        animated: true,
      });
    }, 5000);

    return () => clearInterval(timer);
  }, [promoPaused, promoWidth]);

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
          {PROMO_SLIDES.map(slide => (
            <View
              key={slide.id}
              style={[styles.card, { width: promoWidth || windowWidth }]}
            >
              <PromoGradient />
              <View style={styles.content}>
                <PromoIllustration />
                <View style={styles.copy}>
                  <View style={styles.eyebrowRow}>
                    <View style={styles.eyebrowIcon}>
                      <View style={styles.eyebrowIconInner} />
                    </View>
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
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${slide.title} detay`}
                  onPress={onPressSlide}
                  style={styles.arrow}
                >
                  <Text style={styles.arrowText}>→</Text>
                </Pressable>
              </View>
            </View>
          ))}
        </ScrollView>
      </View>
      <View style={styles.dots}>
        {PROMO_SLIDES.map((slide, index) => (
          <View
            key={slide.id}
            style={[styles.dot, index === promoIndex && styles.activeDot]}
          />
        ))}
      </View>
    </>
  );
}
