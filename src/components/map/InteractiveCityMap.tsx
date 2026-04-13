import React, { useEffect, useMemo, useRef } from "react";
import { Animated, PanResponder, Pressable, StyleSheet, Text, View } from "react-native";

import { colors, mapBounds, radius, spacing, typography } from "@/constants/tokens";
import { EnrichedGame } from "@/types/domain";
import { clamp } from "@/lib/formatting";

type Props = {
  games: EnrichedGame[];
  selectedGameId: string | null;
  onSelectGame: (id: string | null) => void;
  recenterToken: number;
};

const defaultPosition = { x: -185, y: -265, scale: 1.12 };

export function InteractiveCityMap({ games, selectedGameId, onSelectGame, recenterToken }: Props) {
  const translate = useRef(new Animated.ValueXY({ x: -185, y: -265 })).current;
  const scale = useRef(new Animated.Value(1.12)).current;
  const stateRef = useRef(defaultPosition);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: () => {
          translate.setOffset({ x: stateRef.current.x, y: stateRef.current.y });
          translate.setValue({ x: 0, y: 0 });
        },
        onPanResponderMove: Animated.event([null, { dx: translate.x, dy: translate.y }], {
          useNativeDriver: false,
        }),
        onPanResponderRelease: (_, gesture) => {
          stateRef.current.x = clamp(stateRef.current.x + gesture.dx, -420, 40);
          stateRef.current.y = clamp(stateRef.current.y + gesture.dy, -520, 40);
          translate.flattenOffset();
          Animated.spring(translate, {
            toValue: { x: stateRef.current.x, y: stateRef.current.y },
            useNativeDriver: false,
            bounciness: 6,
          }).start();
        },
      }),
    [scale, translate]
  );

  const setZoom = (next: number) => {
    stateRef.current.scale = clamp(next, 0.9, 1.7);
    Animated.spring(scale, {
      toValue: stateRef.current.scale,
      useNativeDriver: false,
      friction: 7,
      tension: 80,
    }).start();
  };

  const centerOn = (x: number, y: number) => {
    stateRef.current.x = clamp(x, -420, 40);
    stateRef.current.y = clamp(y, -520, 40);
    Animated.parallel([
      Animated.spring(translate.x, { toValue: stateRef.current.x, useNativeDriver: false, friction: 8 }),
      Animated.spring(translate.y, { toValue: stateRef.current.y, useNativeDriver: false, friction: 8 }),
    ]).start();
  };

  useEffect(() => {
    stateRef.current = defaultPosition;
    Animated.parallel([
      Animated.spring(translate.x, { toValue: defaultPosition.x, useNativeDriver: false, friction: 8 }),
      Animated.spring(translate.y, { toValue: defaultPosition.y, useNativeDriver: false, friction: 8 }),
      Animated.spring(scale, { toValue: defaultPosition.scale, useNativeDriver: false, friction: 8 }),
    ]).start();
  }, [recenterToken, scale, translate.x, translate.y]);

  useEffect(() => {
    if (!selectedGameId) {
      return;
    }
    const game = games.find((item) => item.id === selectedGameId);
    if (!game) {
      return;
    }
    const left = 130 + (game.longitude + 74.02) * 6200;
    const top = 1020 - (game.latitude - 40.68) * 6800;
    centerOn(-(left - 210), -(top - 300));
  }, [games, selectedGameId]);

  return (
    <View style={styles.wrap}>
      <Animated.View
        {...panResponder.panHandlers}
        style={[
          styles.canvas,
          {
            width: mapBounds.width,
            height: mapBounds.height,
            transform: [...translate.getTranslateTransform(), { scale }],
          },
        ]}
      >
        <View style={styles.water} />
        <View style={[styles.land, styles.landOne]} />
        <View style={[styles.land, styles.landTwo]} />
        <View style={[styles.road, { top: 200, left: 60, width: 320, transform: [{ rotate: "-12deg" }] }]} />
        <View style={[styles.road, { top: 430, left: 210, width: 360, transform: [{ rotate: "20deg" }] }]} />
        <View style={[styles.road, { top: 650, left: 80, width: 420, transform: [{ rotate: "-8deg" }] }]} />

        {games.map((game) => {
          const left = 130 + (game.longitude + 74.02) * 6200;
          const top = 1020 - (game.latitude - 40.68) * 6800;
          const selected = selectedGameId === game.id;
          const color =
            game.matchState === "cancelled"
              ? colors.red
              : game.matchState === "ongoing"
                ? colors.green
                : game.isBestMatch
                  ? colors.blueBright
                  : game.matchState === "ineligible"
                    ? colors.amber
                    : colors.blue;

          return (
            <Pressable
              key={game.id}
              onPress={() => onSelectGame(selected ? null : game.id)}
              style={[
                styles.marker,
                {
                  left,
                  top,
                  backgroundColor: color,
                  transform: [{ scale: selected ? 1.1 : 1 }],
                  borderColor: selected ? colors.white : "rgba(255,255,255,0.22)",
                },
              ]}
            >
              <View style={[styles.markerCore, selected && styles.markerCoreSelected]} />
              <Text style={styles.markerText}>{game.spotsLeft > 0 ? game.spotsLeft : "!"}</Text>
            </Pressable>
          );
        })}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    overflow: "hidden",
  },
  canvas: {
    position: "absolute",
  },
  water: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#09101A",
  },
  land: {
    position: "absolute",
    backgroundColor: "#101C2B",
    borderColor: "rgba(98,130,170,0.18)",
    borderWidth: 1,
  },
  landOne: {
    top: 40,
    left: 120,
    width: 520,
    height: 860,
    borderRadius: 120,
    transform: [{ rotate: "-11deg" }],
  },
  landTwo: {
    top: 120,
    left: 380,
    width: 260,
    height: 760,
    borderRadius: 100,
    transform: [{ rotate: "21deg" }],
    opacity: 0.82,
  },
  road: {
    position: "absolute",
    height: 4,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderRadius: radius.pill,
  },
  marker: {
    position: "absolute",
    minWidth: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 8,
    borderWidth: 1.5,
    shadowColor: "#000",
    shadowOpacity: 0.22,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
  },
  markerCore: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 15,
    backgroundColor: "rgba(255,255,255,0.14)",
  },
  markerCoreSelected: {
    backgroundColor: "rgba(255,255,255,0.22)",
  },
  markerText: {
    color: colors.white,
    fontSize: typography.tiny,
    fontWeight: "800",
  },
});
