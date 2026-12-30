import R from "@dimforge/rapier2d-compat";
const init = R.init();
export async function pendulum() {
  await init;
  const world = new R.World({ x: 0, y: -32 }),
    unit = 130;
  const pivot = world.createRigidBody(
    R.RigidBodyDesc.fixed().setTranslation(0, 2.4),
  );
  const mass = world.createRigidBody(
    R.RigidBodyDesc.dynamic()
      .setCanSleep(false)
      .setAdditionalMass(1)
      .setLinearDamping(3.6)
      .lockRotations(),
  );
  const zero = { x: 0, y: 0 };
  world.createImpulseJoint(
    R.JointData.spring(2.2, 160, 9, zero, zero),
    pivot,
    mass,
    true,
  );
  world.createImpulseJoint(
    R.JointData.rope(3.65, zero, zero),
    pivot,
    mass,
    true,
  );
  return {
    reset(x, y, vx, vy) {
      mass.setTranslation({ x: x / unit, y: y / unit }, true);
      mass.setLinvel({ x: vx / unit, y: vy / unit }, true);
    },
    step(dt, pointer, x, y) {
      const steps = Math.ceil(dt * 120);
      world.timestep = dt / steps;
      for (let i = 0; i < steps; i++) {
        if (pointer) {
          const p = mass.translation(),
            v = mass.linvel();
          mass.applyImpulse(
            {
              x: ((x / unit - p.x) * 1700 - 60 * v.x) * world.timestep,
              y: ((y / unit - p.y) * 1700 - 60 * v.y) * world.timestep,
            },
            true,
          );
        }
        world.step();
      }
      const p = mass.translation(),
        v = mass.linvel();
      return [p.x * unit, p.y * unit, v.x * unit, v.y * unit];
    },
    free: () => world.free(),
  };
}
