import React from 'react';
import {
  Bot, Presentation, Bath, Ban, ArrowUpDown, Camera, Armchair, PersonStanding,
  MapPin, Info, Check, Volume2, VolumeX, Navigation, DoorOpen, Building2, Compass,
  FlaskConical, Cpu, BatteryCharging, PlugZap, Box, ArrowUpRight,
} from 'lucide-react';

const MAP: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  bot: Bot,
  presentation: Presentation,
  bath: Bath,
  ban: Ban,
  'arrow-up-down': ArrowUpDown,
  camera: Camera,
  armchair: Armchair,
  'person-standing': PersonStanding,
  'map-pin': MapPin,
  info: Info,
  check: Check,
  'volume-2': Volume2,
  'volume-x': VolumeX,
  navigation: Navigation,
  'door-open': DoorOpen,
  'building-2': Building2,
  compass: Compass,
  'flask-conical': FlaskConical,
  cpu: Cpu,
  'battery-charging': BatteryCharging,
  'plug-zap': PlugZap,
  box: Box,
  'arrow-up-right': ArrowUpRight,
};

/** Ikon dinamis (dari nama string di data) — hanya ikon Lucide, tanpa emoji. */
export default function Icon({ name, size = 18, className }: { name: string; size?: number; className?: string }) {
  const C = MAP[name] || Info;
  return <C size={size} className={className} />;
}
