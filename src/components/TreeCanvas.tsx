import { useEffect, useRef } from 'react';
import { TreeScene } from '../scene/TreeScene';
import type { GiftStarState, MeOrnament, Overview, PickData, TaggedResult, ViewMode } from '../types';

interface Props {
  overview: Overview | null;
  tagged: TaggedResult | null;
  mode: ViewMode;
  ornament: MeOrnament | null;
  gifts: GiftStarState[];
  onSelect: (data: PickData) => void;
  onHover: (data: PickData | null, x: number, y: number) => void;
  onBackgroundClick: () => void;
  onScene: (scene: TreeScene | null) => void;
  onError: (message: string) => void;
  /** V18：启动页 / 问卷 / 报告等弹层遮挡画布时暂停 3D 渲染，降低卡顿与耗电 */
  suspended?: boolean;
}

export default function TreeCanvas(props: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<TreeScene | null>(null);
  const latest = useRef(props);
  latest.current = props;

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    let scene: TreeScene | null = null;
    try {
      scene = new TreeScene(el, {
        onSelect: (d) => latest.current.onSelect(d),
        onHover: (d, x, y) => latest.current.onHover(d, x, y),
        onBackgroundClick: () => latest.current.onBackgroundClick(),
      });
    } catch (e) {
      latest.current.onError('当前浏览器无法初始化 3D 场景（WebGL）：' + String((e as Error)?.message || e));
      return;
    }
    sceneRef.current = scene;
    scene.setSuspended(!!latest.current.suspended);
    latest.current.onScene(scene);
    return () => {
      latest.current.onScene(null);
      sceneRef.current = null;
      scene?.dispose();
    };
  }, []);

  useEffect(() => {
    if (props.overview && sceneRef.current) sceneRef.current.setOverview(props.overview);
  }, [props.overview]);

  useEffect(() => {
    if (props.tagged && sceneRef.current) sceneRef.current.setTopics(props.tagged);
  }, [props.tagged]);

  useEffect(() => {
    sceneRef.current?.setWorksMode(props.mode === 'works');
  }, [props.mode]);

  useEffect(() => {
    if (props.ornament && sceneRef.current) {
      sceneRef.current.setUserOrnament(props.ornament.profile, props.ornament.blessing, props.ornament.frame);
    }
  }, [props.ornament]);

  useEffect(() => {
    if (sceneRef.current) sceneRef.current.setGiftStars(props.gifts);
  }, [props.gifts]);

  useEffect(() => {
    sceneRef.current?.setSuspended(!!props.suspended);
  }, [props.suspended]);

  return (
    <div
      ref={wrapRef}
      className="canvas-root"
      role="img"
      aria-label="TRAE 社区圣诞树 3D 场景：可拖动旋转、滚轮缩放、点击树上挂饰；详细数据见图例与年报"
    />
  );
}