export interface MovingObject {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  isTarget: boolean;
  color: string;
}

export interface PhysicsConfig {
  speed: number;
  width: number;
  height: number;
  margin: number;
}

export function createObjects(
  count: number,
  targetCount: number,
  config: PhysicsConfig,
  objectRadius: number
): MovingObject[] {
  const objects: MovingObject[] = [];
  const { speed, width, height, margin } = config;
  const usedPositions: { x: number; y: number }[] = [];
  const minDist = objectRadius * 3;

  for (let i = 0; i < count; i++) {
    let x: number, y: number, valid: boolean;
    do {
      x = margin + Math.random() * (width - margin * 2);
      y = margin + Math.random() * (height - margin * 2);
      valid = usedPositions.every(
        (p) => Math.sqrt((p.x - x) ** 2 + (p.y - y) ** 2) > minDist
      );
    } while (!valid);
    usedPositions.push({ x, y });

    const angle = Math.random() * Math.PI * 2;
    objects.push({
      id: i,
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      r: objectRadius,
      isTarget: i < targetCount,
      color: '#636e72',
    });
  }

  return objects;
}

export function updatePositions(objects: MovingObject[], width: number, height: number, margin: number): void {
  for (const obj of objects) {
    obj.x += obj.vx;
    obj.y += obj.vy;

    if (obj.x - obj.r < margin) {
      obj.x = margin + obj.r;
      obj.vx *= -1;
    }
    if (obj.x + obj.r > width - margin) {
      obj.x = width - margin - obj.r;
      obj.vx *= -1;
    }
    if (obj.y - obj.r < margin) {
      obj.y = margin + obj.r;
      obj.vy *= -1;
    }
    if (obj.y + obj.r > height - margin) {
      obj.y = height - margin - obj.r;
      obj.vy *= -1;
    }
  }

  for (let i = 0; i < objects.length; i++) {
    for (let j = i + 1; j < objects.length; j++) {
      const a = objects[i];
      const b = objects[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const minDist = a.r + b.r;
      if (dist < minDist && dist > 0) {
        const overlap = (minDist - dist) / 2;
        const nx = dx / dist;
        const ny = dy / dist;
        a.x -= nx * overlap;
        a.y -= ny * overlap;
        b.x += nx * overlap;
        b.y += ny * overlap;
        const relVx = a.vx - b.vx;
        const relVy = a.vy - b.vy;
        const relDot = relVx * nx + relVy * ny;
        if (relDot > 0) {
          a.vx -= relDot * nx;
          a.vy -= relDot * ny;
          b.vx += relDot * nx;
          b.vy += relDot * ny;
        }
      }
    }
  }
}

export function randomizeSpeeds(objects: MovingObject[], speed: number): void {
  for (const obj of objects) {
    const angle = Math.random() * Math.PI * 2;
    obj.vx = Math.cos(angle) * speed;
    obj.vy = Math.sin(angle) * speed;
  }
}
