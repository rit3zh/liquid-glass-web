const MOTION_PAGE_MORPHING_CODE = `import { GlassContainer, MotionGlassView } from '@liquid-glass/react';

<GlassContainer spacing={40} className="grid place-items-center *:[grid-area:1/1]">
  <MotionGlassView animate={{ x: expanded ? -60 : 0 }} className="size-20" />
  <AnimatePresence>
    {expanded && (
      <MotionGlassView
        initial={{ x: 0, scale: 0 }}
        animate={{ x: 60, scale: 1 }}
        exit={{ x: 0, scale: 0, transition: { duration: 0.2 } }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        className="size-20"
      />
    )}
  </AnimatePresence>
</GlassContainer>`;

const MOTION_PAGE_DRAGGING_CODE = `<GlassContainer ref={area} spacing={24} className="relative h-80">
  <GlassView className="absolute top-10 left-10 size-28" />
  <MotionGlassView
    drag
    dragMomentum={false}
    dragConstraints={area}
    className="absolute top-20 left-48 h-20 w-32"
  />
</GlassContainer>`;

export { MOTION_PAGE_DRAGGING_CODE, MOTION_PAGE_MORPHING_CODE };
