import { useEffect, useState } from 'react';
import {
  getShapeBounds,
  rotateShape,
  type GameItem,
  type Rotation,
  type SpriteId,
} from '../../shared/game/index.ts';

type ItemSpriteProps = {
  readonly item: GameItem;
  readonly rotation: Rotation;
  readonly className?: string;
  readonly animateIdle?: boolean;
};

const CELL_PX = 16;

type FidgetMode = 'none' | 'blink' | 'tail';

const computeCatSeed = (id: string): number => {
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) {
    hash = (hash * 31 + id.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
};

const GingerCatArtwork = ({ fidget }: { readonly fidget: FidgetMode }) => (
  <g>
    {/* 2x2 Sleeping Ginger Cat curled on a teal-sage beanbag cushion */}
    <rect x="2" y="3" width="28" height="26" fill="#1A110C" />
    <rect x="3" y="4" width="26" height="24" fill="#456A5C" />
    <rect x="3" y="24" width="26" height="4" fill="#324F44" />
    <rect x="4" y="5" width="24" height="3" fill="#5B8773" />
    {/* Warm terracotta pillow corner */}
    <rect x="19" y="4" width="10" height="9" fill="#B34D2A" />
    <rect x="20" y="5" width="8" height="7" fill="#D66D3A" />
    {/* Curled ginger cat body */}
    <rect x="6" y="9" width="20" height="16" fill="#1A110C" />
    <rect x="7" y="10" width="18" height="14" fill="#E88E52" />
    <rect x="8" y="20" width="16" height="4" fill="#D66D3A" />
    {/* Tabby stripes */}
    <rect x="15" y="10" width="2" height="5" fill="#B34D2A" />
    <rect x="19" y="10" width="2" height="6" fill="#B34D2A" />
    {/* Cat ears (twitch softly on blink/ear fidget) */}
    <g className={fidget === 'blink' ? 'cat-tail-twitch' : ''}>
      <rect x="7" y="7" width="4" height="4" fill="#1A110C" />
      <rect x="13" y="7" width="4" height="4" fill="#1A110C" />
      <rect x="8" y="8" width="2" height="3" fill="#E88E52" />
      <rect x="14" y="8" width="2" height="3" fill="#E88E52" />
    </g>
    {/* Face, closed eyes, blush & cream paws */}
    <rect x="8" y="12" width="7" height="6" fill="#F4B856" />
    <rect x="9" y="14" width="2" height="1" fill="#1A110C" />
    <rect x="13" y="14" width="2" height="1" fill="#1A110C" />
    <rect x="8" y="16" width="1" height="1" fill="#D66D3A" />
    <rect x="14" y="16" width="1" height="1" fill="#D66D3A" />
    <rect x="11" y="16" width="2" height="1" fill="#B34D2A" />
    <rect x="6" y="21" width="5" height="3" fill="#FAF0DC" />
    <rect
      x="13"
      y="22"
      width="10"
      height="2"
      fill="#F4B856"
      className={fidget === 'tail' ? 'cat-tail-twitch' : ''}
    />
  </g>
);

const CalicoLoafArtwork = ({ fidget }: { readonly fidget: FidgetMode }) => (
  <g>
    {/* 3x2 Calico Loaf Cat stretched on a cozy woven moss-and-terracotta rug */}
    <rect x="2" y="2" width="44" height="28" fill="#1A110C" />
    <rect x="3" y="3" width="42" height="26" fill="#3E4632" />
    <rect x="4" y="4" width="40" height="24" fill="#5B8773" />
    <rect x="5" y="5" width="38" height="22" fill="#D66D3A" opacity="0.35" />
    {/* Rug tassels */}
    <rect x="3" y="6" width="2" height="2" fill="#EEDAB4" />
    <rect x="3" y="12" width="2" height="2" fill="#EEDAB4" />
    <rect x="3" y="18" width="2" height="2" fill="#EEDAB4" />
    <rect x="43" y="6" width="2" height="2" fill="#EEDAB4" />
    <rect x="43" y="12" width="2" height="2" fill="#EEDAB4" />
    <rect x="43" y="18" width="2" height="2" fill="#EEDAB4" />
    {/* Loafing calico cat body */}
    <rect x="7" y="9" width="32" height="16" fill="#1A110C" />
    <rect x="8" y="10" width="30" height="14" fill="#FAF0DC" />
    <rect x="8" y="21" width="30" height="3" fill="#EEDAB4" />
    {/* Calico ginger & espresso patches */}
    <rect x="19" y="10" width="9" height="7" fill="#E88E52" />
    <rect x="21" y="10" width="5" height="4" fill="#D66D3A" />
    <rect x="29" y="12" width="8" height="9" fill="#3D281D" />
    <rect x="32" y="10" width="5" height="5" fill="#543728" />
    {/* Cat ears on left head */}
    <g className={fidget === 'blink' ? 'cat-tail-twitch' : ''}>
      <rect x="8" y="6" width="5" height="4" fill="#1A110C" />
      <rect x="15" y="6" width="5" height="4" fill="#1A110C" />
      <rect x="9" y="7" width="3" height="3" fill="#E88E52" />
      <rect x="16" y="7" width="3" height="3" fill="#3D281D" />
    </g>
    {/* Face, happy closed eyes, pink nose & whiskers */}
    <rect x="9" y="10" width="9" height="8" fill="#FAF0DC" />
    <rect x="9" y="10" width="4" height="4" fill="#E88E52" />
    <rect x="10" y="14" width="2" height="1" fill="#1A110C" />
    <rect x="15" y="14" width="2" height="1" fill="#1A110C" />
    <rect x="13" y="16" width="2" height="1" fill="#E99184" />
    {/* Tucked loaf paws & tail */}
    <rect x="9" y="21" width="4" height="3" fill="#EEDAB4" />
    <rect x="15" y="21" width="4" height="3" fill="#EEDAB4" />
    <g className={fidget === 'tail' ? 'cat-tail-twitch' : ''}>
      <rect x="38" y="17" width="4" height="5" fill="#1A110C" />
      <rect x="38" y="18" width="3" height="3" fill="#E88E52" />
    </g>
  </g>
);

const TuxedoKittyArtwork = ({ fidget }: { readonly fidget: FidgetMode }) => (
  <g>
    {/* 2x1 Stretching Tuxedo Kitten */}
    <rect x="2" y="3" width="28" height="11" fill="#1A110C" />
    {/* Ears */}
    <rect x="4" y="1" width="3" height="3" fill="#1A110C" />
    <rect x="9" y="1" width="3" height="3" fill="#1A110C" />
    <rect x="5" y="2" width="1" height="2" fill="#E99184" />
    <rect x="10" y="2" width="1" height="2" fill="#E99184" />
    {/* Black fur body & white tuxedo chest/paws */}
    <rect x="3" y="4" width="23" height="9" fill="#2B292B" />
    <rect x="4" y="5" width="8" height="6" fill="#3D393B" />
    <rect x="6" y="10" width="7" height="3" fill="#FAF0DC" />
    <rect x="3" y="11" width="4" height="2" fill="#FAF0DC" />
    {/* Bright amber eyes (blink cleanly to fur + 1px closed lid) & pink nose */}
    {fidget === 'blink' ? (
      <>
        <rect x="5" y="7" width="2" height="1" fill="#1A110C" />
        <rect x="9" y="7" width="2" height="1" fill="#1A110C" />
      </>
    ) : (
      <>
        <rect x="5" y="6" width="2" height="2" fill="#F4B856" />
        <rect x="9" y="6" width="2" height="2" fill="#F4B856" />
      </>
    )}
    <rect x="7" y="8" width="2" height="1" fill="#E99184" />
    {/* Curled white-tipped tail */}
    <g className={fidget === 'tail' ? 'cat-tail-twitch' : ''}>
      <rect x="25" y="6" width="5" height="4" fill="#1A110C" />
      <rect x="25" y="7" width="4" height="2" fill="#2B292B" />
      <rect x="28" y="7" width="2" height="2" fill="#FAF0DC" />
    </g>
  </g>
);

const SiameseCatArtwork = ({ fidget }: { readonly fidget: FidgetMode }) => (
  <g>
    {/* L-shape: occupies (0,0), (1,0), (1,1). Cell (0,1) stays empty! */}
    {/* Cozy yarn & curled tail in (0,0) */}
    <g className={fidget === 'tail' ? 'cat-tail-twitch' : ''}>
      <rect x="2" y="5" width="14" height="8" fill="#1A110C" />
      <rect x="3" y="6" width="13" height="6" fill="#6E4833" />
    </g>
    <rect x="3" y="4" width="7" height="7" fill="#1A110C" />
    <rect x="4" y="5" width="5" height="5" fill="#D66D3A" />
    <rect x="5" y="6" width="3" height="2" fill="#F4B856" />
    {/* Siamese head in (1,0) & sitting cream body down into (1,1) */}
    <rect x="17" y="3" width="12" height="27" fill="#1A110C" />
    {/* Ears */}
    <rect x="17" y="1" width="4" height="3" fill="#1A110C" />
    <rect x="25" y="1" width="4" height="3" fill="#1A110C" />
    <rect x="18" y="2" width="2" height="2" fill="#543728" />
    <rect x="26" y="2" width="2" height="2" fill="#543728" />
    {/* Cream body & chocolate mask/paws */}
    <rect x="18" y="4" width="10" height="25" fill="#EEDAB4" />
    <rect x="19" y="6" width="8" height="6" fill="#543728" />
    {/* Bright cyan-blue Siamese eyes */}
    {fidget === 'blink' ? (
      <>
        <rect x="20" y="9" width="2" height="1" fill="#1A110C" />
        <rect x="24" y="9" width="2" height="1" fill="#1A110C" />
      </>
    ) : (
      <>
        <rect x="20" y="8" width="2" height="2" fill="#6AA9BE" />
        <rect x="24" y="8" width="2" height="2" fill="#6AA9BE" />
      </>
    )}
    <rect x="22" y="10" width="2" height="1" fill="#3D281D" />
    {/* Cozy sage collar & tucked cocoa paws */}
    <rect x="18" y="14" width="10" height="2" fill="#7BA58F" />
    <rect x="22" y="15" width="2" height="2" fill="#F4B856" />
    <rect x="18" y="25" width="4" height="4" fill="#543728" />
    <rect x="24" y="25" width="4" height="4" fill="#543728" />
  </g>
);

const PottedCatArtwork = ({ fidget }: { readonly fidget: FidgetMode }) => (
  <g>
    {/* L-shape: occupies (0,0), (0,1), (1,1). Cell (1,0) stays empty! */}
    {/* Grey tabby kitty head & ivy leaves peeking in (0,0) */}
    <rect x="2" y="3" width="12" height="14" fill="#1A110C" />
    <rect x="2" y="1" width="4" height="3" fill="#1A110C" />
    <rect x="10" y="1" width="4" height="3" fill="#1A110C" />
    <rect x="3" y="2" width="2" height="2" fill="#8E9AA8" />
    <rect x="11" y="2" width="2" height="2" fill="#8E9AA8" />
    <rect x="3" y="4" width="10" height="12" fill="#8E9AA8" />
    <rect x="6" y="4" width="4" height="3" fill="#5E6A78" />
    {/* Happy kitty face */}
    {fidget === 'blink' ? (
      <>
        <rect x="5" y="9" width="2" height="1" fill="#1A110C" />
        <rect x="9" y="9" width="2" height="1" fill="#1A110C" />
      </>
    ) : (
      <>
        <rect x="5" y="8" width="2" height="2" fill="#1A110C" />
        <rect x="9" y="8" width="2" height="2" fill="#1A110C" />
      </>
    )}
    <rect x="7" y="10" width="2" height="1" fill="#E99184" />
    <rect x="3" y="13" width="10" height="3" fill="#FAF0DC" />
    {/* Terracotta pot in (0,1) */}
    <rect x="2" y="16" width="13" height="14" fill="#1A110C" />
    <rect x="3" y="17" width="11" height="3" fill="#E88E52" />
    <rect x="4" y="20" width="9" height="9" fill="#B34D2A" />
    <rect x="5" y="20" width="4" height="8" fill="#D66D3A" />
    {/* Trailing moss-green ivy & striped tail in (1,1) */}
    <rect x="14" y="18" width="15" height="11" fill="#1A110C" />
    <rect x="15" y="19" width="13" height="9" fill="#3E4632" />
    <rect x="16" y="20" width="5" height="4" fill="#7BA58F" />
    <rect x="22" y="21" width="5" height="4" fill="#5B8773" />
    <g className={fidget === 'tail' ? 'cat-tail-twitch' : ''}>
      <rect x="17" y="24" width="7" height="3" fill="#8E9AA8" />
      <rect x="19" y="24" width="2" height="3" fill="#5E6A78" />
    </g>
  </g>
);

const DreamyKittyArtwork = ({ fidget }: { readonly fidget: FidgetMode }) => (
  <g>
    {/* 2x1 Sleepy Caramel Kitten curled in a cozy amber scarf */}
    <rect x="2" y="3" width="28" height="11" fill="#1A110C" />
    <rect x="3" y="4" width="26" height="9" fill="#D66D3A" />
    <rect x="4" y="5" width="24" height="7" fill="#F4B856" />
    {/* Curled caramel kitten */}
    <rect x="6" y="3" width="19" height="9" fill="#1A110C" />
    <g className={fidget === 'blink' ? 'cat-tail-twitch' : ''}>
      <rect x="7" y="2" width="3" height="2" fill="#1A110C" />
      <rect x="12" y="2" width="3" height="2" fill="#1A110C" />
    </g>
    <rect x="7" y="4" width="17" height="7" fill="#EEDAB4" />
    <rect x="15" y="4" width="8" height="5" fill="#E88E52" />
    {/* Sleeping eyes & nose */}
    <rect x="8" y="6" width="2" height="1" fill="#1A110C" />
    <rect x="12" y="6" width="2" height="1" fill="#1A110C" />
    <rect x="10" y="8" width="2" height="1" fill="#E99184" />
    <rect
      x="22"
      y="8"
      width="4"
      height="2"
      fill="#FAF0DC"
      className={fidget === 'tail' ? 'cat-tail-twitch' : ''}
    />
  </g>
);

const MarmaladeCatArtwork = ({ fidget }: { readonly fidget: FidgetMode }) => (
  <g>
    {/* L-shape: occupies (0,0), (1,0), (0,1). Cell (1,1) stays empty! */}
    {/* Cozy marmalade tabby cat peeking over a cushion across (0,0)-(1,0) */}
    <rect x="2" y="3" width="27" height="12" fill="#1A110C" />
    <rect x="4" y="1" width="4" height="3" fill="#1A110C" />
    <rect x="12" y="1" width="4" height="3" fill="#1A110C" />
    <rect x="5" y="2" width="2" height="2" fill="#E88E52" />
    <rect x="13" y="2" width="2" height="2" fill="#E88E52" />
    <rect x="3" y="4" width="25" height="10" fill="#E88E52" />
    <rect
      x="17"
      y="5"
      width="10"
      height="8"
      fill="#D66D3A"
      className={fidget === 'tail' ? 'cat-tail-twitch' : ''}
    />
    {/* Stripe & cozy face */}
    <rect x="9" y="4" width="2" height="3" fill="#B34D2A" />
    {fidget === 'blink' ? (
      <>
        <rect x="6" y="8" width="2" height="1" fill="#1A110C" />
        <rect x="12" y="8" width="2" height="1" fill="#1A110C" />
      </>
    ) : (
      <>
        <rect x="6" y="7" width="2" height="2" fill="#1A110C" />
        <rect x="12" y="7" width="2" height="2" fill="#1A110C" />
      </>
    )}
    <rect x="9" y="9" width="2" height="1" fill="#FAF0DC" />
    {/* Cozy sage scarf & hanging paws/tail in (0,1) */}
    <rect x="2" y="14" width="13" height="15" fill="#1A110C" />
    <rect x="3" y="15" width="11" height="4" fill="#7BA58F" />
    <rect x="3" y="19" width="11" height="9" fill="#E88E52" />
    <rect x="4" y="24" width="4" height="4" fill="#FAF0DC" />
    <rect x="9" y="24" width="4" height="4" fill="#FAF0DC" />
  </g>
);

const QuiltCatArtwork = ({ fidget }: { readonly fidget: FidgetMode }) => (
  <g>
    {/* L-shape: occupies (0,0), (1,0), (0,1), (0,2). Cells (1,1) & (1,2) stay empty! */}
    {/* Head on pillow across (0,0)-(1,0) */}
    <rect x="14" y="2" width="16" height="12" fill="#1A110C" />
    <rect x="15" y="3" width="14" height="10" fill="#EEDAB4" />
    <rect x="16" y="4" width="11" height="8" fill="#FAF0DC" />
    {/* Cat ears & face tucked at (0,0)-(1,0) */}
    <rect x="2" y="2" width="13" height="44" fill="#1A110C" />
    <g className={fidget === 'blink' ? 'cat-tail-twitch' : ''}>
      <rect x="4" y="1" width="3" height="2" fill="#1A110C" />
      <rect x="10" y="1" width="3" height="2" fill="#1A110C" />
    </g>
    <rect x="3" y="3" width="11" height="11" fill="#FAF0DC" />
    <rect x="3" y="3" width="5" height="4" fill="#E88E52" />
    <rect x="5" y="7" width="2" height="1" fill="#1A110C" />
    <rect x="10" y="7" width="2" height="1" fill="#1A110C" />
    <rect x="8" y="9" width="2" height="1" fill="#E99184" />
    <rect x="16" y="7" width="6" height="4" fill="#E88E52" />
    <rect x="17" y="8" width="2" height="2" fill="#FAF0DC" />
    {/* Plaid blanket body down (0,1)-(0,2) */}
    <rect x="3" y="14" width="11" height="31" fill="#D66D3A" />
    <rect x="3" y="16" width="11" height="5" fill="#F4B856" />
    <rect x="3" y="25" width="11" height="5" fill="#EEDAB4" />
    <rect x="3" y="34" width="11" height="5" fill="#F4B856" />
    <rect x="7" y="14" width="3" height="27" fill="#B34D2A" opacity="0.55" />
    {/* Little ginger tail tip peeking at bottom */}
    <rect
      x="5"
      y="41"
      width="6"
      height="4"
      fill="#E88E52"
      className={fidget === 'tail' ? 'cat-tail-twitch' : ''}
    />
  </g>
);

const AshKittyArtwork = ({ fidget }: { readonly fidget: FidgetMode }) => (
  <g>
    {/* 2x1 Sleek Ash-Blue Cat stretched horizontally */}
    <rect x="2" y="3" width="28" height="11" fill="#1A110C" />
    <rect x="4" y="1" width="3" height="3" fill="#1A110C" />
    <rect x="9" y="1" width="3" height="3" fill="#1A110C" />
    <rect x="5" y="2" width="1" height="2" fill="#E99184" />
    <rect x="10" y="2" width="1" height="2" fill="#E99184" />
    <rect x="3" y="4" width="23" height="9" fill="#6B7785" />
    <rect x="4" y="5" width="20" height="4" fill="#8E9AA8" />
    {/* Golden eyes & silver paws */}
    {fidget === 'blink' ? (
      <>
        <rect x="5" y="7" width="2" height="1" fill="#1A110C" />
        <rect x="9" y="7" width="2" height="1" fill="#1A110C" />
      </>
    ) : (
      <>
        <rect x="5" y="6" width="2" height="2" fill="#F4B856" />
        <rect x="9" y="6" width="2" height="2" fill="#F4B856" />
      </>
    )}
    <rect x="7" y="8" width="2" height="1" fill="#E99184" />
    <rect x="4" y="11" width="4" height="2" fill="#C9BEA8" />
    {/* Striped tail */}
    <g className={fidget === 'tail' ? 'cat-tail-twitch' : ''}>
      <rect x="25" y="6" width="5" height="4" fill="#1A110C" />
      <rect x="25" y="7" width="4" height="2" fill="#8E9AA8" />
      <rect x="27" y="7" width="1" height="2" fill="#4B5563" />
    </g>
  </g>
);

const StretchTabbyArtwork = ({ fidget }: { readonly fidget: FidgetMode }) => (
  <g>
    {/* L-shape: occupies (0,0), (1,0), (2,0), (2,1). Cells (0,1) & (1,1) stay empty! */}
    {/* Long golden-brown tabby stretched across (0,0)-(2,0) */}
    <rect x="2" y="3" width="43" height="11" fill="#1A110C" />
    <rect x="4" y="1" width="3" height="3" fill="#1A110C" />
    <rect x="10" y="1" width="3" height="3" fill="#1A110C" />
    <rect x="5" y="2" width="1" height="2" fill="#E88E52" />
    <rect x="11" y="2" width="1" height="2" fill="#E88E52" />
    <rect x="3" y="4" width="41" height="9" fill="#C98A4B" />
    {/* Tabby stripes */}
    <rect x="16" y="4" width="3" height="5" fill="#6E4833" />
    <rect x="23" y="4" width="3" height="5" fill="#6E4833" />
    <rect x="30" y="4" width="3" height="5" fill="#6E4833" />
    {/* Happy face & outstretched paws */}
    {fidget === 'blink' ? (
      <>
        <rect x="5" y="7" width="2" height="1" fill="#1A110C" />
        <rect x="10" y="7" width="2" height="1" fill="#1A110C" />
      </>
    ) : (
      <>
        <rect x="5" y="6" width="2" height="2" fill="#1A110C" />
        <rect x="10" y="6" width="2" height="2" fill="#1A110C" />
      </>
    )}
    <rect x="8" y="8" width="2" height="1" fill="#E99184" />
    <rect x="3" y="11" width="5" height="2" fill="#FAF0DC" />
    {/* Fluffy hanging tail & yarn ball in (2,1) */}
    <rect x="35" y="13" width="10" height="16" fill="#1A110C" />
    <g className={fidget === 'tail' ? 'cat-tail-twitch' : ''}>
      <rect x="36" y="13" width="8" height="10" fill="#C98A4B" />
      <rect x="36" y="17" width="8" height="2" fill="#6E4833" />
    </g>
    <rect x="36" y="23" width="8" height="5" fill="#D66D3A" />
    <rect x="38" y="24" width="4" height="3" fill="#F4B856" />
  </g>
);

const TeacupKittyArtwork = ({ fidget }: { readonly fidget: FidgetMode }) => (
  <g>
    {/* L-shape: occupies (0,0), (1,0), (0,1). Cell (1,1) stays empty! */}
    <rect x="2" y="4" width="27" height="11" fill="#1A110C" />
    {/* Kitten head peeking out */}
    <rect x="6" y="1" width="3" height="3" fill="#1A110C" />
    <rect x="13" y="1" width="3" height="3" fill="#1A110C" />
    <rect x="7" y="2" width="1" height="2" fill="#FAF0DC" />
    <rect x="14" y="2" width="1" height="2" fill="#FAF0DC" />
    <rect x="5" y="3" width="12" height="7" fill="#FAF0DC" />
    {fidget === 'blink' ? (
      <>
        <rect x="7" y="6" width="2" height="1" fill="#1A110C" />
        <rect x="12" y="6" width="2" height="1" fill="#1A110C" />
      </>
    ) : (
      <>
        <rect x="7" y="5" width="2" height="2" fill="#1A110C" />
        <rect x="12" y="5" width="2" height="2" fill="#1A110C" />
      </>
    )}
    <rect x="10" y="7" width="2" height="1" fill="#E99184" />
    {/* Sage ceramic teacup & handle */}
    <rect x="3" y="9" width="21" height="5" fill="#7BA58F" />
    <rect x="4" y="10" width="19" height="2" fill="#A9CDBE" />
    <rect x="24" y="7" width="4" height="5" fill="#7BA58F" />
    <rect x="25" y="8" width="2" height="3" fill="#36251B" />
    {/* Cozy saucer & amber ribbon tail in (0,1) */}
    <rect x="2" y="14" width="13" height="14" fill="#1A110C" />
    <rect x="3" y="15" width="11" height="4" fill="#EEDAB4" />
    <g className={fidget === 'tail' ? 'cat-tail-twitch' : ''}>
      <rect x="3" y="19" width="11" height="8" fill="#F4B856" />
      <rect x="5" y="21" width="7" height="4" fill="#D66D3A" />
    </g>
  </g>
);

const BasketCatArtwork = ({ fidget }: { readonly fidget: FidgetMode }) => (
  <g>
    {/* L-shape: occupies (0,0), (1,0), (1,1). Cell (0,1) stays empty! */}
    <rect x="2" y="4" width="27" height="11" fill="#1A110C" />
    {/* Cat ears & tortie face */}
    <rect x="17" y="1" width="4" height="3" fill="#1A110C" />
    <rect x="24" y="1" width="4" height="3" fill="#1A110C" />
    <rect x="18" y="2" width="2" height="2" fill="#543728" />
    <rect x="25" y="2" width="2" height="2" fill="#E88E52" />
    <rect x="17" y="3" width="11" height="9" fill="#543728" />
    <rect x="22" y="4" width="5" height="5" fill="#E88E52" />
    {fidget === 'blink' ? (
      <>
        <rect x="19" y="7" width="2" height="1" fill="#1A110C" />
        <rect x="24" y="7" width="2" height="1" fill="#1A110C" />
      </>
    ) : (
      <>
        <rect x="19" y="6" width="2" height="2" fill="#F4B856" />
        <rect x="24" y="6" width="2" height="2" fill="#F4B856" />
      </>
    )}
    <rect x="21" y="8" width="2" height="1" fill="#E99184" />
    {/* Woven wicker basket across (0,0)-(1,0) */}
    <rect x="3" y="9" width="25" height="5" fill="#A97550" />
    <rect x="5" y="10" width="4" height="3" fill="#6E4833" />
    <rect x="11" y="10" width="4" height="3" fill="#6E4833" />
    <rect x="17" y="10" width="4" height="3" fill="#6E4833" />
    {/* Dangling fluffy tortie tail & cushion in (1,1) */}
    <rect x="17" y="14" width="12" height="15" fill="#1A110C" />
    <rect x="18" y="15" width="10" height="13" fill="#A97550" />
    <g className={fidget === 'tail' ? 'cat-tail-twitch' : ''}>
      <rect x="19" y="17" width="8" height="9" fill="#543728" />
      <rect x="20" y="19" width="4" height="4" fill="#E88E52" />
      <rect x="23" y="23" width="3" height="3" fill="#F4B856" />
    </g>
  </g>
);

const GenericPieceArtwork = ({
  widthPx,
  heightPx,
  fill,
}: {
  readonly widthPx: number;
  readonly heightPx: number;
  readonly fill: string;
}) => (
  <g>
    <rect x="2" y="2" width={widthPx - 4} height={heightPx - 4} fill="#1A110C" />
    <rect x="3" y="3" width={widthPx - 6} height={heightPx - 6} fill={fill} />
  </g>
);

const renderSpriteArtwork = (
  spriteId: SpriteId,
  baseWidthPx: number,
  baseHeightPx: number,
  fidget: FidgetMode
) => {
  switch (spriteId) {
    case 'hoodie':
      return <GingerCatArtwork fidget={fidget} />;
    case 'book':
      return <CalicoLoafArtwork fidget={fidget} />;
    case 'charger':
      return <TuxedoKittyArtwork fidget={fidget} />;
    case 'socks':
      return <SiameseCatArtwork fidget={fidget} />;
    case 'toiletry-pouch':
      return <PottedCatArtwork fidget={fidget} />;
    case 'phone':
      return <DreamyKittyArtwork fidget={fidget} />;
    case 'camera':
      return <MarmaladeCatArtwork fidget={fidget} />;
    case 'slippers':
      return <QuiltCatArtwork fidget={fidget} />;
    case 'passport':
      return <AshKittyArtwork fidget={fidget} />;
    case 'sunglasses':
      return <StretchTabbyArtwork fidget={fidget} />;
    case 'snacks':
      return <TeacupKittyArtwork fidget={fidget} />;
    case 'tea-tin':
      return <BasketCatArtwork fidget={fidget} />;
    default:
      return (
        <GenericPieceArtwork
          widthPx={baseWidthPx}
          heightPx={baseHeightPx}
          fill="#F4B856"
        />
      );
  }
};

export const ItemSprite = ({
  item,
  rotation,
  className = 'w-full h-full',
  animateIdle = true,
}: ItemSpriteProps) => {
  const [fidgetMode, setFidgetMode] = useState<FidgetMode>('none');

  useEffect(() => {
    if (!animateIdle) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    let cancelled = false;
    let waitTimer: number | null = null;
    let resetTimer: number | null = null;

    const scheduleNextFidget = () => {
      const intervalMs = 3000 + Math.floor(Math.random() * 4000);
      waitTimer = window.setTimeout(() => {
        if (cancelled) return;
        setFidgetMode(Math.random() < 0.55 ? 'blink' : 'tail');
        resetTimer = window.setTimeout(() => {
          if (cancelled) return;
          setFidgetMode('none');
          scheduleNextFidget();
        }, 220);
      }, intervalMs);
    };

    scheduleNextFidget();

    return () => {
      cancelled = true;
      if (waitTimer !== null) {
        window.clearTimeout(waitTimer);
      }
      if (resetTimer !== null) {
        window.clearTimeout(resetTimer);
      }
    };
  }, [animateIdle]);

  const activeFidget: FidgetMode = animateIdle ? fidgetMode : 'none';
  const seed = computeCatSeed(item.id);
  const breatheDurationSec = (2.55 + (seed % 9) * 0.11).toFixed(2);
  const breatheDelaySec = -((seed % 11) * 0.29).toFixed(2);

  const baseBounds = getShapeBounds(item.baseCells);
  const rotatedBounds = getShapeBounds(rotateShape(item.baseCells, rotation));

  const baseW = baseBounds.width * CELL_PX;
  const baseH = baseBounds.height * CELL_PX;
  const viewW = rotatedBounds.width * CELL_PX;
  const viewH = rotatedBounds.height * CELL_PX;

  let transform = '';
  if (rotation === 90) {
    transform = `translate(${baseH}, 0) rotate(90)`;
  } else if (rotation === 180) {
    transform = `translate(${baseW}, ${baseH}) rotate(180)`;
  } else if (rotation === 270) {
    transform = `translate(0, ${baseW}) rotate(270)`;
  }

  return (
    <svg
      role="img"
      viewBox={`0 0 ${viewW} ${viewH}`}
      className={`pixel-crisp select-none pointer-events-none ${
        animateIdle ? 'animate-cat-breathe' : ''
      } ${className}`}
      style={
        animateIdle
          ? {
              animationDuration: `${breatheDurationSec}s`,
              animationDelay: `${breatheDelaySec}s`,
            }
          : undefined
      }
      shapeRendering="crispEdges"
      aria-label={`${item.name} pixel art`}
    >
      <g transform={transform}>
        {renderSpriteArtwork(item.spriteId, baseW, baseH, activeFidget)}
      </g>
    </svg>
  );
};
