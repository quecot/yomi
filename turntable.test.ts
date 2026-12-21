import { expect, test } from "bun:test";
import { greeting, recordPose, revolution, unfold } from "./src/diorama";
import { circuit, loopLength, radius, rail, toyMotion } from "./src/miniature";

test("the miniature enters and changes passengers entirely offstage", () => {
  for (const halfWidth of [177, 197, 380, 850]) {
    const start = toyMotion(0, halfWidth);
    const end = toyMotion(circuit - 0.01, halfWidth);
    const next = toyMotion(circuit, halfWidth);
    expect(rail(start.at).x).toBeLessThan(-halfWidth - 60);
    expect(rail(end.at).x).toBeGreaterThan(halfWidth + 60);
    expect(end.car).toBe(start.car);
    expect(next.at).toBe(start.at);
    expect(next.car.paint).not.toBe(start.car.paint);
    expect(rail(toyMotion(4, halfWidth).at).x).toBeCloseTo(-47, 0);
  }
});

test("the two approaches meet the vinyl smoothly and the rails stay parallel", () => {
  for (let s = -260; s <= loopLength + 260; s += 0.5) {
    const a = rail(s),
      b = rail(s + 0.5);
    const inside = rail(s, -9.7),
      outside = rail(s, 9.7);
    expect(Math.hypot(b.x - a.x, b.z - a.z)).toBeCloseTo(0.5, 4);
    expect(Math.hypot(outside.x - inside.x, outside.z - inside.z)).toBeCloseTo(
      19.4,
      5,
    );
  }
});

test("a single trip visits the front twice and the far side once", () => {
  for (const width of [177, 197, 380, 850]) {
    const landmarks = [];
    let previous = 0;
    for (let frame = 0; frame < 30 * circuit; frame++) {
      const train = toyMotion(frame / 30, width);
      if (train.at < 0 || train.at > loopLength) continue;
      const point = rail(train.at);
      expect(train.at).toBeGreaterThan(previous);
      expect(Math.hypot(point.x, point.z)).toBeCloseTo(radius, 6);
      if (Math.abs(point.z) > radius - 1)
        landmarks.push(point.z > 0 ? "front" : "back");
      previous = train.at;
    }
    expect(landmarks.filter((p, i) => p !== landmarks[i - 1])).toEqual([
      "front",
      "back",
      "front",
    ]);
  }
});

test("the terrain rotates as a rigid body, facing forward at each greeting", () => {
  const anchor = (time: number) => recordPose(time).point(0, -89);
  expect(anchor(greeting)).toEqual({ x: 0, z: -89 });
  expect(anchor(greeting + revolution / 4).x).toBeCloseTo(89);
  expect(anchor(greeting + revolution / 2).z).toBeCloseTo(89);
  expect(anchor(greeting + circuit).z).toBeCloseTo(-89);
  for (let i = 0; i <= 100; i++) {
    const pose = recordPose((i * circuit) / 100);
    const sign = pose.point(-73, -45);
    const tree = pose.point(88, -45);
    expect(Math.hypot(tree.x - sign.x, tree.z - sign.z)).toBeCloseTo(161, 7);
  }
});

test("the entry settles once and remains fully open between passengers", () => {
  expect(unfold(-0.01)).toBe(0);
  expect(unfold(0.22)).toBeGreaterThan(0);
  expect(unfold(0.44)).toBeGreaterThan(1);
  expect(unfold(greeting)).toBe(1);
  expect(unfold(circuit)).toBe(1);
});

test("the driver waves during the stop, after the brake dip and before departure", () => {
  const frame = (t: number) => toyMotion(t, 197);
  expect(frame(2.42).lean).toBeLessThan(0);
  expect(frame(2.77).lean).toBeGreaterThan(0);
  expect(frame(2.48).at).toBeGreaterThan(frame(3.4).at);
  expect(frame(3.7).wave).toBe(1);
  expect(frame(3.7).at).toBeCloseTo(frame(4.5).at, 1);
  expect(frame(5.5).wave).toBe(0);
  expect(frame(5.54).at).toBeLessThan(frame(4.5).at);
  expect(frame(6).at).toBeGreaterThan(frame(5.54).at);
});
