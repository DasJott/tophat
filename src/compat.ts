// Copyright (C) 2024 Todd Kulesza <todd@dropline.net>

// This file is part of TopHat.

// TopHat is free software: you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.

// TopHat is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
// GNU General Public License for more details.

// You should have received a copy of the GNU General Public License
// along with TopHat. If not, see <https://www.gnu.org/licenses/>.

// Helpers to bridge API differences between GNOME Shell versions.
// Only import this from shell-side code, never from prefs.

import Clutter from 'gi://Clutter';
import St from 'gi://St';

import * as PopupMenu from 'resource:///org/gnome/shell/ui/popupMenu.js';
import * as Config from 'resource:///org/gnome/shell/misc/config.js';

export const GnomeMajorVer = parseInt(Config.PACKAGE_VERSION.split('.')[0]);

// St.BoxLayout gained the 'orientation' property in GNOME 48; the
// 'vertical' property was deprecated then and removed in GNOME 51.
const HasBoxOrientation = GnomeMajorVer >= 48;

// PopupMenu.open()/close() take a params object since GNOME 51.
const HasPopupParams = GnomeMajorVer >= 51;

export const BoxOrientationSignal = HasBoxOrientation
  ? 'notify::orientation'
  : 'notify::vertical';

interface LegacyBoxLayout {
  vertical: boolean;
}

export function isBoxVertical(box: St.BoxLayout): boolean {
  if (HasBoxOrientation) {
    return box.orientation === Clutter.Orientation.VERTICAL;
  }
  return (box as unknown as LegacyBoxLayout).vertical;
}

export function setBoxVertical(box: St.BoxLayout, vertical: boolean) {
  if (HasBoxOrientation) {
    box.orientation = vertical
      ? Clutter.Orientation.VERTICAL
      : Clutter.Orientation.HORIZONTAL;
  } else {
    (box as unknown as LegacyBoxLayout).vertical = vertical;
  }
}

export function newVerticalBox(
  params: Partial<St.BoxLayout.ConstructorProps> = {}
): St.BoxLayout {
  const box = new St.BoxLayout(params);
  setBoxVertical(box, true);
  return box;
}

type AnyMenu = PopupMenu.PopupMenu | PopupMenu.PopupDummyMenu;

export function openMenu(menu: AnyMenu) {
  if (HasPopupParams) {
    // @ts-expect-error GNOME 51+ signature, not yet in the type definitions
    menu.open({ animate: true });
  } else {
    menu.open(true);
  }
}

export function closeMenu(menu: AnyMenu) {
  if (HasPopupParams) {
    // @ts-expect-error GNOME 51+ signature, not yet in the type definitions
    menu.close({ animate: true });
  } else {
    menu.close(true);
  }
}
