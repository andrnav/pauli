import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Konva from "konva";
import { Group, Image as KImage, Layer, Rect, Shape, Stage, Text, Transformer } from "react-konva";
import { CANVAS, collageBackgrounds, collageConfig, collageTemplates } from "@/config/collage.config";
import { PHRASE_STYLES } from "@/config/work-jokes.config";
import type { CollageItem, PhotoItem, PhraseItem } from "@/types";
import { cropRect, drawPattern, photoArea } from "@/lib/collage";
import { fontStyleFor, loadCollageFonts } from "@/lib/fonts";
import { useImage } from "@/lib/imageCache";
import { LINE_HEIGHT, phrasePadding } from "@/lib/textMeasure";
import { clamp } from "@/lib/utils";

export interface CollageCanvasProps {
  items: CollageItem[];
  templateId: string;
  backgroundId: string;
  selectedId?: string | null;
  onSelect?: (id: string | null) => void;
  onChange?: (id: string, patch: Partial<CollageItem>) => void;
  onEditText?: (id: string) => void;
  onFontsReady?: () => void;
  readOnly?: boolean;
  stageRef?: React.RefObject<Konva.Stage | null>;
}

const W = CANVAS.width;
const H = CANVAS.height;

/* ---------------- background ---------------- */

function Background({ backgroundId, templateId }: { backgroundId: string; templateId: string }) {
  const bg = collageBackgrounds.find((b) => b.id === backgroundId) ?? collageBackgrounds[0];
  const tpl = collageTemplates.find((t) => t.id === templateId);
  const stops = bg.colors.flatMap((c, i) => [bg.colors.length === 1 ? 0 : i / (bg.colors.length - 1), c]);
  return (
    <>
      {bg.type === "gradient" ? (
        <Rect name="bg" width={W} height={H} fillLinearGradientStartPoint={{ x: 0, y: 0 }} fillLinearGradientEndPoint={{ x: W * 0.6, y: H }} fillLinearGradientColorStops={stops} />
      ) : (
        <Rect name="bg" width={W} height={H} fill={bg.colors[0]} />
      )}
      {bg.type === "pattern" && bg.pattern && (
        <Shape name="bg" listening={false} sceneFunc={(ctx) => drawPattern((ctx as unknown as { _context: CanvasRenderingContext2D })._context, bg.pattern!, bg.colors, W, H)} />
      )}
      {tpl?.header && (
        <Text
          listening={false}
          x={0} y={34} width={W} height={CANVAS.header - 50}
          text={tpl.header.text}
          align="center" verticalAlign="middle"
          fontFamily={tpl.header.fontFamily} fontStyle="800" fontSize={88}
          fillLinearGradientStartPoint={{ x: W * 0.2, y: 0 }} fillLinearGradientEndPoint={{ x: W * 0.8, y: 0 }}
          fillLinearGradientColorStops={[0, "#ff8a00", 0.5, "#ff2e93", 1, "#7c3aed"]}
        />
      )}
    </>
  );
}

/* ---------------- photo ---------------- */

interface NodeProps<T> {
  item: T;
  interactive: boolean;
  onSelect: (id: string) => void;
  onChange: (id: string, patch: Partial<CollageItem>) => void;
  onEditText?: (id: string) => void;
}

function roundedClip(x: number, y: number, w: number, h: number, r: number) {
  return (ctx: Konva.Context) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  };
}

function PhotoNode({ item, interactive, onSelect, onChange }: NodeProps<PhotoItem>) {
  const img = useImage(item.src);
  const area = photoArea(item.width, item.height, item.frame);
  const polaroid = item.frame === "polaroid";
  const bottom = item.width * 0.2;
  const select = () => onSelect(item.id);

  return (
    <Group
      id={item.id}
      name="item"
      x={item.x} y={item.y}
      offsetX={item.width / 2} offsetY={item.height / 2}
      rotation={item.rotation}
      draggable={interactive}
      listening={interactive}
      onMouseDown={select}
      onTouchStart={select}
      onDragEnd={(e) => onChange(item.id, { x: clamp(e.target.x(), 0, W), y: clamp(e.target.y(), 0, H) })}
      onTransformEnd={(e) => {
        const node = e.target;
        const s = node.scaleX(); // uniform – ratio locked by the transformer
        node.scaleX(1); node.scaleY(1);
        const w = clamp(item.width * s, collageConfig.minPhotoWidth, collageConfig.maxPhotoWidth);
        const f = w / item.width;
        onChange(item.id, { x: node.x(), y: node.y(), rotation: node.rotation(), width: w, height: item.height * f });
      }}
    >
      <Rect
        width={item.width} height={item.height} fill="#ffffff"
        cornerRadius={polaroid ? 3 : 10}
        shadowColor="#2b1747" shadowBlur={polaroid ? 28 : 16} shadowOffsetY={polaroid ? 12 : 7} shadowOpacity={polaroid ? 0.28 : 0.22}
      />
      {img && (
        <Group clipFunc={polaroid ? undefined : roundedClip(area.x, area.y, area.w, area.h, 10)}>
          <KImage image={img} x={area.x} y={area.y} width={area.w} height={area.h} crop={cropRect(item)} listening={false} />
        </Group>
      )}
      {polaroid && item.caption && (
        <Text
          x={item.width * 0.04} y={item.height - bottom} width={item.width * 0.92} height={bottom}
          text={item.caption} align="center" verticalAlign="middle"
          fontFamily="Caveat" fontStyle="bold" fontSize={bottom * 0.46} fill="#3a2a4d" listening={false}
        />
      )}
    </Group>
  );
}

/* ---------------- phrase ---------------- */

function PhraseBackground({ item }: { item: PhraseItem }) {
  const st = PHRASE_STYLES[item.style];
  const { width: w, height: h } = item;
  const shadow = st?.shadow
    ? { shadowColor: st.shadow.color, shadowBlur: st.shadow.blur, shadowOffsetX: st.shadow.offsetX, shadowOffsetY: st.shadow.offsetY, shadowOpacity: st.shadow.opacity }
    : {};
  const stroke = st?.strokeColor ? { stroke: st.strokeColor, strokeWidth: st.strokeWidth ?? 4, lineJoin: "round" as const } : {};
  const fill = item.backgroundColor;

  switch (item.shape) {
    case "rect":
      return <Rect width={w} height={h} fill={fill} cornerRadius={item.style === "comic-yellow" ? 8 : Math.min(28, h / 4)} {...shadow} {...stroke} />;
    case "pill":
      return <Rect width={w} height={h} fill={fill} cornerRadius={h / 2} {...shadow} {...stroke} />;
    case "bubble": {
      const tail = item.fontSize * 0.7;
      return (
        <Shape
          width={w} height={h} fill={fill} {...shadow} {...stroke}
          sceneFunc={(ctx, shape) => {
            const r = Math.min(h / 2, 30);
            ctx.beginPath();
            ctx.moveTo(r, 0);
            ctx.lineTo(w - r, 0); ctx.arcTo(w, 0, w, r, r);
            ctx.lineTo(w, h - r); ctx.arcTo(w, h, w - r, h, r);
            ctx.lineTo(w * 0.26, h); ctx.lineTo(w * 0.07, h + tail); ctx.lineTo(w * 0.12, h);
            ctx.lineTo(r, h); ctx.arcTo(0, h, 0, h - r, r);
            ctx.lineTo(0, r); ctx.arcTo(0, 0, r, 0, r);
            ctx.closePath();
            ctx.fillStrokeShape(shape);
          }}
        />
      );
    }
    case "ticket": {
      const r = clamp(h * 0.16, 10, 24);
      const cy = h / 2;
      return (
        <>
          <Shape
            width={w} height={h} fill={fill} {...shadow}
            sceneFunc={(ctx, shape) => {
              ctx.beginPath();
              ctx.moveTo(0, 0); ctx.lineTo(w, 0); ctx.lineTo(w, cy - r);
              ctx.arc(w, cy, r, -Math.PI / 2, Math.PI / 2, true);
              ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.lineTo(0, cy + r);
              ctx.arc(0, cy, r, Math.PI / 2, -Math.PI / 2, true);
              ctx.closePath();
              ctx.fillStrokeShape(shape);
            }}
          />
          <Rect x={r + 8} y={8} width={w - (r + 8) * 2} height={h - 16} stroke={item.textColor} opacity={0.35} strokeWidth={2} dash={[10, 7]} cornerRadius={4} listening={false} />
        </>
      );
    }
    case "stamp":
      return (
        <>
          <Rect width={w} height={h} fill={fill} cornerRadius={10} stroke={item.textColor} strokeWidth={7} />
          <Rect x={12} y={12} width={w - 24} height={h - 24} cornerRadius={4} stroke={item.textColor} strokeWidth={2} listening={false} />
        </>
      );
    case "burst":
      return (
        <Shape
          width={w} height={h} fill={fill} {...shadow} {...stroke}
          sceneFunc={(ctx, shape) => {
            const n = 18;
            ctx.beginPath();
            for (let i = 0; i < n * 2; i++) {
              const a = (i * Math.PI) / n;
              const k = i % 2 ? 0.84 : 1;
              const x = w / 2 + Math.cos(a) * (w / 2) * k;
              const y = h / 2 + Math.sin(a) * (h / 2) * k;
              if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
            }
            ctx.closePath();
            ctx.fillStrokeShape(shape);
          }}
        />
      );
    case "polaroid":
      return (
        <>
          <Rect width={w} height={h} fill="#ffffff" cornerRadius={3} shadowColor="#2b1747" shadowBlur={22} shadowOffsetY={10} shadowOpacity={0.3} />
          <Rect x={w / 2 - 60} y={-16} width={120} height={32} fill={fill} opacity={0.8} rotation={-3} listening={false} />
        </>
      );
    case "card":
      return (
        <>
          <Rect width={w} height={h} fill={fill} cornerRadius={16} stroke="rgba(60,30,100,0.10)" strokeWidth={2} {...shadow} />
          <Rect x={0} y={14} width={9} height={h - 28} fill={item.textColor} cornerRadius={4} listening={false} />
        </>
      );
    default:
      return null;
  }
}

function PhraseNode({ item, interactive, onSelect, onChange, onEditText }: NodeProps<PhraseItem>) {
  const st = PHRASE_STYLES[item.style];
  const pad = phrasePadding(item.shape, item.fontSize, item.width);
  const select = () => onSelect(item.id);
  const outline = item.shape === "none";
  return (
    <Group
      id={item.id}
      name="item"
      x={item.x} y={item.y}
      offsetX={item.width / 2} offsetY={item.height / 2}
      rotation={item.rotation}
      scaleX={item.scale} scaleY={item.scale}
      draggable={interactive}
      listening={interactive}
      onMouseDown={select}
      onTouchStart={select}
      onDblClick={() => onEditText?.(item.id)}
      onDblTap={() => onEditText?.(item.id)}
      onDragEnd={(e) => onChange(item.id, { x: clamp(e.target.x(), 0, W), y: clamp(e.target.y(), 0, H) })}
      onTransformEnd={(e) => {
        const node = e.target;
        const s = clamp(node.scaleX(), 0.25, 4);
        node.scaleX(s); node.scaleY(s);
        onChange(item.id, { x: node.x(), y: node.y(), rotation: node.rotation(), scale: s });
      }}
    >
      <PhraseBackground item={item} />
      <Rect width={item.width} height={item.height} fill="rgba(0,0,0,0.001)" />
      <Text
        x={pad.x} y={pad.y} width={item.width - pad.x * 2} height={item.height - pad.y * 2}
        text={item.text || " "}
        fontSize={item.fontSize} fontFamily={item.fontFamily} fontStyle={fontStyleFor(item.fontFamily)}
        lineHeight={LINE_HEIGHT} align={item.align} verticalAlign="middle"
        fill={item.textColor} listening={false}
        {...(outline
          ? {
              stroke: item.backgroundColor, strokeWidth: item.fontSize * 0.22, fillAfterStrokeEnabled: true, lineJoin: "round" as const,
              shadowColor: st?.shadow?.color, shadowBlur: st?.shadow?.blur, shadowOffsetY: st?.shadow?.offsetY, shadowOpacity: st?.shadow?.opacity,
            }
          : {})}
      />
    </Group>
  );
}

/* ---------------- canvas ---------------- */

export default function CollageCanvas({
  items, templateId, backgroundId, selectedId = null, onSelect, onChange, onEditText, onFontsReady, readOnly = false, stageRef,
}: CollageCanvasProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const localStage = useRef<Konva.Stage | null>(null);
  const stage = stageRef ?? localStage;
  const trRef = useRef<Konva.Transformer>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [fontsV, setFontsV] = useState(0);
  const isTouch = typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches;

  useLayoutEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const update = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    let alive = true;
    loadCollageFonts().then(() => {
      if (!alive) return;
      setFontsV((v) => v + 1);
      onFontsReady?.();
    });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const scale = size.w && size.h ? Math.min(size.w / W, size.h / H) : 0;
  const sorted = useMemo(() => [...items].sort((a, b) => a.zIndex - b.zIndex), [items]);

  useEffect(() => {
    const tr = trRef.current;
    const st = stage.current;
    if (!tr || !st) return;
    const node = selectedId && !readOnly ? st.findOne("#" + selectedId) : null;
    tr.nodes(node ? [node] : []);
    tr.getLayer()?.batchDraw();
  }, [selectedId, items, readOnly, fontsV, scale, stage]);

  const select = (id: string) => onSelect?.(id);
  const change = (id: string, patch: Partial<CollageItem>) => onChange?.(id, patch);

  return (
    <div ref={boxRef} className="flex h-full w-full items-center justify-center">
      {scale > 0 && (
        <Stage
          ref={stage}
          width={W * scale} height={H * scale} scaleX={scale} scaleY={scale}
          listening={!readOnly}
          style={{ boxShadow: "0 20px 50px -20px rgba(60,20,90,0.45)", borderRadius: 6, overflow: "hidden", lineHeight: 0 }}
          onMouseDown={(e) => { if (e.target === e.target.getStage() || e.target.name() === "bg") onSelect?.(null); }}
          onTouchStart={(e) => { if (e.target === e.target.getStage() || e.target.name() === "bg") onSelect?.(null); }}
        >
          <Layer key={`bg-${fontsV}`} listening={!readOnly}>
            <Background backgroundId={backgroundId} templateId={templateId} />
          </Layer>
          <Layer key={`items-${fontsV}`}>
            {sorted.map((it) =>
              it.kind === "photo" ? (
                <PhotoNode key={it.id} item={it} interactive={!readOnly} onSelect={select} onChange={change} />
              ) : (
                <PhraseNode key={it.id} item={it} interactive={!readOnly} onSelect={select} onChange={change} onEditText={onEditText} />
              )
            )}
            {!readOnly && (
              <Transformer
                ref={trRef}
                keepRatio
                enabledAnchors={["top-left", "top-right", "bottom-left", "bottom-right"]}
                rotateEnabled
                rotationSnaps={[0, 90, 180, 270]}
                rotationSnapTolerance={4}
                anchorSize={isTouch ? 26 : 14}
                anchorCornerRadius={8}
                anchorStroke="#ff2e93" anchorFill="#ffffff" borderStroke="#ff2e93" borderStrokeWidth={2}
                rotateAnchorOffset={isTouch ? 44 : 32}
                boundBoxFunc={(oldBox, newBox) => (newBox.width < 50 || newBox.height < 30 ? oldBox : newBox)}
              />
            )}
          </Layer>
        </Stage>
      )}
    </div>
  );
}
