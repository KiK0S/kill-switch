export type BoardSize = {
  width: number;
  height: number;
  cardWidth: number;
  cardHeight: number;
};
export function networkLayout(order: string[], size: BoardSize) {
  const { width, height, cardWidth, cardHeight } = size;
  const radiusX = Math.max(0, (width - cardWidth) / 2 - 12);
  const radiusY = Math.max(0, (height - cardHeight) / 2 - 12);
  return {
    radiusX,
    radiusY,
    points: order.map((id, index) => ({
      id,
      x: width / 2 + radiusX * Math.sin((index * 2 * Math.PI) / order.length),
      y: height / 2 - radiusY * Math.cos((index * 2 * Math.PI) / order.length),
    })),
  };
}
export function selfVotePath(x: number, y: number, size: BoardSize) {
  const direction = x > size.width / 2 ? -1 : 1;
  const edge = x + direction * (size.cardWidth / 2 - 2);
  const outer = x + direction * (size.cardWidth / 2 + 24);
  return `M ${edge} ${y - 16} Q ${outer} ${y - 36} ${outer} ${y} Q ${outer} ${y + 36} ${edge} ${y + 16}`;
}
