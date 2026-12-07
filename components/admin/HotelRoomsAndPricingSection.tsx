"use client";

import { FaPlus, FaTrash } from "react-icons/fa";
import { HOTEL_ROOM_TYPE_PRESETS } from "@/lib/hotelPricing";

export interface AdminHotelUnifiedRow {
  id?: string;
  validFrom: string;
  validUntil: string;
  roomType: string;
  capacity: number;
  pricePerNight: number | "";
  hasKaabaView: boolean;
}

export function mergeRoomsAndPeriodsToRows(
  rooms: Array<{
    id?: string;
    roomType: string;
    capacity?: number;
    pricePerNight?: number;
    hasKaabaView?: boolean;
  }> = [],
  pricePeriods: Array<{
    id?: string;
    validFrom: string;
    validUntil: string;
    roomType?: string;
    pricePerNight: number;
  }> = []
): AdminHotelUnifiedRow[] {
  const roomMap = new Map(
    rooms.map((r) => [
      r.roomType.trim(),
      {
        capacity: Number(r.capacity || 2),
        pricePerNight: Number(r.pricePerNight || 0),
        hasKaabaView: Boolean(r.hasKaabaView),
      },
    ])
  );

  const rows: AdminHotelUnifiedRow[] = [];
  const roomsWithPeriods = new Set<string>();

  for (const period of pricePeriods) {
    const rt = (period.roomType || "").trim();
    const matchedRoom = rt ? roomMap.get(rt) : undefined;
    const preset = HOTEL_ROOM_TYPE_PRESETS.find((p) => p.roomType === rt);
    if (rt) roomsWithPeriods.add(rt);

    rows.push({
      id: period.id,
      validFrom: period.validFrom || "",
      validUntil: period.validUntil || "",
      roomType: rt,
      capacity: matchedRoom?.capacity ?? preset?.capacity ?? 2,
      pricePerNight: Number(period.pricePerNight || matchedRoom?.pricePerNight || 0),
      hasKaabaView: matchedRoom?.hasKaabaView ?? preset?.hasKaabaView ?? false,
    });
  }

  for (const room of rooms) {
    const rt = room.roomType.trim();
    if (!roomsWithPeriods.has(rt)) {
      rows.push({
        id: room.id,
        validFrom: "",
        validUntil: "",
        roomType: rt,
        capacity: Number(room.capacity || 2),
        pricePerNight: Number(room.pricePerNight || 0),
        hasKaabaView: Boolean(room.hasKaabaView),
      });
    }
  }

  return rows;
}

export function buildHotelRoomsAndPeriods(rows: AdminHotelUnifiedRow[]) {
  const roomByType = new Map<
    string,
    { roomType: string; capacity: number; pricePerNight: number; hasKaabaView: boolean }
  >();

  const pricePeriods: Array<{
    validFrom: string;
    validUntil: string;
    roomType: string;
    pricePerNight: number;
  }> = [];

  for (const row of rows) {
    const rt = row.roomType.trim();
    const price = Number(row.pricePerNight || 0);

    if (rt) {
      const existing = roomByType.get(rt);
      if (!existing) {
        roomByType.set(rt, {
          roomType: rt,
          capacity: Number(row.capacity || 2),
          pricePerNight: price,
          hasKaabaView: Boolean(row.hasKaabaView),
        });
      } else if (price > 0 && (existing.pricePerNight <= 0 || price < existing.pricePerNight)) {
        existing.pricePerNight = price;
      }
    }

    if (row.validFrom && row.validUntil && price > 0) {
      pricePeriods.push({
        validFrom: row.validFrom,
        validUntil: row.validUntil,
        roomType: rt,
        pricePerNight: price,
      });
    }
  }

  return {
    rooms: Array.from(roomByType.values()),
    pricePeriods,
  };
}

interface HotelRoomsAndPricingSectionProps {
  rows: AdminHotelUnifiedRow[];
  setRows: React.Dispatch<React.SetStateAction<AdminHotelUnifiedRow[]>>;
}

export default function HotelRoomsAndPricingSection({
  rows,
  setRows,
}: HotelRoomsAndPricingSectionProps) {
  const handleAddRow = () => {
    const usedNames = new Set(rows.map((r) => r.roomType.trim()));
    const nextPreset =
      HOTEL_ROOM_TYPE_PRESETS.find((preset) => !usedNames.has(preset.roomType)) ||
      HOTEL_ROOM_TYPE_PRESETS[0];

    const lastRow = rows[rows.length - 1];

    setRows((prev) => [
      ...prev,
      {
        validFrom: lastRow?.validFrom || "",
        validUntil: lastRow?.validUntil || "",
        roomType: nextPreset.roomType,
        capacity: nextPreset.capacity,
        pricePerNight: nextPreset.defaultPrice,
        hasKaabaView: nextPreset.hasKaabaView,
      },
    ]);
  };

  const handleRoomSelectChange = (index: number, selectedType: string) => {
    const preset = HOTEL_ROOM_TYPE_PRESETS.find((p) => p.roomType === selectedType);
    setRows((prev) =>
      prev.map((r, i) => {
        if (i !== index) return r;
        if (!preset) {
          return { ...r, roomType: selectedType };
        }
        return {
          ...r,
          roomType: preset.roomType,
          capacity: preset.capacity,
          hasKaabaView: preset.hasKaabaView,
          pricePerNight:
            Number(r.pricePerNight) > 0 ? r.pricePerNight : preset.defaultPrice,
        };
      })
    );
  };

  const handleFieldChange = (
    index: number,
    field: "validFrom" | "validUntil" | "capacity" | "pricePerNight" | "hasKaabaView",
    val: string | number | boolean
  ) => {
    setRows((prev) =>
      prev.map((r, i) => (i === index ? { ...r, [field]: val } : r))
    );
  };

  const handleRemoveRow = (index: number) => {
    setRows((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="bg-white border border-zinc-200 rounded-xl p-6 sm:p-7 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-100 pb-3">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-900">
            3. Room Categories &amp; Nightly Tariffs ({rows.length} Categories)
          </h2>
          <p className="text-xs text-zinc-500 mt-0.5">
            Select room type, optional start/end dates, capacity, and nightly price in SAR.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAddRow}
          className="px-3.5 py-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-xs font-semibold rounded-lg transition-colors inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
        >
          <FaPlus className="text-[10px]" />
          <span>Add Room Type</span>
        </button>
      </div>

      {rows.length === 0 ? (
        <p className="text-xs text-zinc-400 py-3">
          No room categories added yet. Click &ldquo;Add Room Type&rdquo; to add one.
        </p>
      ) : (
        <div className="space-y-3">
          {rows.map((r, idx) => {
            const isPreset = HOTEL_ROOM_TYPE_PRESETS.some(
              (p) => p.roomType === r.roomType
            );
            return (
              <div
                key={r.id || idx}
                className="grid grid-cols-1 md:grid-cols-12 gap-3 p-3.5 rounded-lg border border-zinc-200 bg-zinc-50/50 items-end"
              >
                <div className="md:col-span-2">
                  <label className="block text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-1">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={r.validFrom}
                    max={r.validUntil || undefined}
                    onChange={(e) =>
                      handleFieldChange(idx, "validFrom", e.target.value)
                    }
                    className="w-full px-2.5 py-2 bg-white border border-zinc-200 rounded-lg text-xs text-zinc-900 focus:outline-none focus:border-[#c5a059]"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-1">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={r.validUntil}
                    min={r.validFrom || undefined}
                    onChange={(e) =>
                      handleFieldChange(idx, "validUntil", e.target.value)
                    }
                    className="w-full px-2.5 py-2 bg-white border border-zinc-200 rounded-lg text-xs text-zinc-900 focus:outline-none focus:border-[#c5a059]"
                  />
                </div>

                <div className="md:col-span-3">
                  <label className="block text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-1">
                    Room Type
                  </label>
                  <select
                    value={r.roomType}
                    onChange={(e) => handleRoomSelectChange(idx, e.target.value)}
                    className="w-full px-2.5 py-2 bg-white border border-zinc-200 rounded-lg text-xs text-zinc-900 focus:outline-none focus:border-[#c5a059]"
                  >
                    <option value="">All Room Types</option>
                    {!isPreset && r.roomType && (
                      <option value={r.roomType}>{r.roomType}</option>
                    )}
                    {HOTEL_ROOM_TYPE_PRESETS.map((preset) => (
                      <option key={preset.roomType} value={preset.roomType}>
                        {preset.roomType}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-1">
                  <label className="block text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-1">
                    Cap
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={r.capacity}
                    onChange={(e) =>
                      handleFieldChange(idx, "capacity", Number(e.target.value))
                    }
                    className="w-full px-2 py-2 bg-white border border-zinc-200 rounded-lg text-xs text-zinc-900 focus:outline-none focus:border-[#c5a059]"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-1">
                    Price / Night (SAR)
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={r.pricePerNight}
                    onChange={(e) =>
                      handleFieldChange(
                        idx,
                        "pricePerNight",
                        e.target.value === "" ? "" : Number(e.target.value)
                      )
                    }
                    className="w-full px-2.5 py-2 bg-white border border-zinc-200 rounded-lg text-xs text-zinc-900 focus:outline-none focus:border-[#c5a059]"
                  />
                </div>

                <div className="md:col-span-2 flex items-center justify-between pb-1">
                  <label className="flex items-center gap-1.5 text-[11px] font-medium text-zinc-600 cursor-pointer whitespace-nowrap">
                    <input
                      type="checkbox"
                      checked={r.hasKaabaView}
                      onChange={(e) =>
                        handleFieldChange(idx, "hasKaabaView", e.target.checked)
                      }
                      className="rounded border-zinc-300 text-[#c5a059]"
                    />
                    <span>Kaaba View</span>
                  </label>

                  <button
                    type="button"
                    onClick={() => handleRemoveRow(idx)}
                    className="p-2 text-zinc-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                    title="Remove Room"
                    aria-label="Remove Room"
                  >
                    <FaTrash className="text-xs" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
