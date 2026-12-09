"use client";

import { FaCalendarAlt, FaPlus, FaTrash } from "react-icons/fa";
import { useTranslations } from "next-intl";
import { HOTEL_STANDARD_ROOM_CATEGORIES } from "@/lib/hotelPricing";
import { translateDbTerm } from "@/lib/dbTranslations";

export interface AdminHotelCategoryRate {
  roomType: string;
  capacity: number;
  rate: number | "";
}

export interface AdminHotelPricePeriodBlock {
  id: string;
  validFrom: string;
  validUntil: string;
  rates: AdminHotelCategoryRate[];
}

let blockCounter = 0;
function createBlockId(): string {
  blockCounter += 1;
  return `period_${Date.now()}_${blockCounter}_${Math.random().toString(36).slice(2, 6)}`;
}

export function createEmptyPricePeriodBlock(
  prefillRates?: Partial<Record<string, number | "">>
): AdminHotelPricePeriodBlock {
  return {
    id: createBlockId(),
    validFrom: "",
    validUntil: "",
    rates: HOTEL_STANDARD_ROOM_CATEGORIES.map((cat) => ({
      roomType: cat.roomType,
      capacity: cat.capacity,
      rate: prefillRates?.[cat.roomType] ?? "",
    })),
  };
}

function matchCategoryKey(rawType: string): string | null {
  const normalized = rawType.trim().toLowerCase();
  if (!normalized) return null;
  if (normalized.includes("sharing")) return "Sharing Bed";
  if (normalized.includes("double")) return "Double Bed";
  if (normalized.includes("triple")) return "Triple Bed";
  if (normalized.includes("quad")) return "Quad Bed";
  if (normalized.includes("quint")) return "Quint Bed";
  return null;
}

export function mergeRoomsAndPeriodsToBlocks(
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
): AdminHotelPricePeriodBlock[] {
  const baseRateMap = new Map<string, number>();
  for (const room of rooms) {
    const matched = matchCategoryKey(room.roomType) || room.roomType.trim();
    const price = Number(room.pricePerNight || 0);
    if (matched && price > 0 && !baseRateMap.has(matched)) {
      baseRateMap.set(matched, price);
    }
  }

  if (pricePeriods.length === 0) {
    const prefill: Partial<Record<string, number | "">> = {};
    for (const cat of HOTEL_STANDARD_ROOM_CATEGORIES) {
      const rate = baseRateMap.get(cat.roomType);
      if (rate !== undefined) prefill[cat.roomType] = rate;
    }
    return [createEmptyPricePeriodBlock(prefill)];
  }

  const grouped = new Map<
    string,
    {
      validFrom: string;
      validUntil: string;
      ratesByType: Map<string, number>;
      generalRate?: number;
    }
  >();

  for (const period of pricePeriods) {
    const validFrom = period.validFrom || "";
    const validUntil = period.validUntil || "";
    const key = `${validFrom}__${validUntil}`;
    if (!grouped.has(key)) {
      grouped.set(key, {
        validFrom,
        validUntil,
        ratesByType: new Map<string, number>(),
      });
    }
    const group = grouped.get(key)!;
    const price = Number(period.pricePerNight || 0);
    const matched = period.roomType ? matchCategoryKey(period.roomType) : null;
    if (matched) {
      group.ratesByType.set(matched, price);
    } else if (!period.roomType?.trim() && price > 0) {
      group.generalRate = price;
    }
  }

  return Array.from(grouped.values()).map((group) => ({
    id: createBlockId(),
    validFrom: group.validFrom,
    validUntil: group.validUntil,
    rates: HOTEL_STANDARD_ROOM_CATEGORIES.map((cat) => {
      const periodRate = group.ratesByType.get(cat.roomType);
      const fallbackRate = group.generalRate ?? baseRateMap.get(cat.roomType);
      return {
        roomType: cat.roomType,
        capacity: cat.capacity,
        rate: periodRate !== undefined ? periodRate : fallbackRate ?? "",
      };
    }),
  }));
}

export function buildHotelRoomsAndPeriodsFromBlocks(
  blocks: AdminHotelPricePeriodBlock[]
) {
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

  for (const block of blocks) {
    for (const item of block.rates) {
      const price = Number(item.rate || 0);
      if (price <= 0) continue;

      const existing = roomByType.get(item.roomType);
      if (!existing) {
        roomByType.set(item.roomType, {
          roomType: item.roomType,
          capacity: item.capacity,
          pricePerNight: price,
          hasKaabaView: false,
        });
      } else if (price < existing.pricePerNight) {
        existing.pricePerNight = price;
      }

      if (block.validFrom && block.validUntil) {
        pricePeriods.push({
          validFrom: block.validFrom,
          validUntil: block.validUntil,
          roomType: item.roomType,
          pricePerNight: price,
        });
      }
    }
  }

  return {
    rooms: Array.from(roomByType.values()),
    pricePeriods,
  };
}

interface HotelRoomsAndPricingSectionProps {
  blocks: AdminHotelPricePeriodBlock[];
  setBlocks: React.Dispatch<React.SetStateAction<AdminHotelPricePeriodBlock[]>>;
}

export default function HotelRoomsAndPricingSection({
  blocks,
  setBlocks,
}: HotelRoomsAndPricingSectionProps) {
  const tAdmin = useTranslations("admin");
  const tCommon = useTranslations("common");
  const tDb = useTranslations("dbTerms");
  const handleAddPricePeriod = () => {
    setBlocks((prev) => [...prev, createEmptyPricePeriodBlock()]);
  };

  const handleRemovePricePeriod = (blockId: string) => {
    setBlocks((prev) => prev.filter((b) => b.id !== blockId));
  };

  const handleDateChange = (
    blockId: string,
    field: "validFrom" | "validUntil",
    value: string
  ) => {
    setBlocks((prev) =>
      prev.map((block) =>
        block.id === blockId ? { ...block, [field]: value } : block
      )
    );
  };

  const handleRateChange = (
    blockId: string,
    roomType: string,
    value: string
  ) => {
    const parsed: number | "" = value === "" ? "" : Number(value);
    setBlocks((prev) =>
      prev.map((block) => {
        if (block.id !== blockId) return block;
        return {
          ...block,
          rates: block.rates.map((r) =>
            r.roomType === roomType ? { ...r, rate: parsed } : r
          ),
        };
      })
    );
  };

  return (
    <div className="bg-white border border-zinc-200 rounded-xl p-6 sm:p-7 space-y-5">
      {/* Top Heading & Add Price Period + Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-100 pb-4">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-900">
            {tAdmin("roomCategoriesTitle")}
          </h2>
          <p className="text-xs text-zinc-500 mt-0.5">
            {tAdmin("roomCategoriesSub")}
          </p>
        </div>

        <button
          type="button"
          onClick={handleAddPricePeriod}
          className="px-4 py-2 bg-[#c5a059] hover:bg-[#b08c47] text-white text-xs font-semibold rounded-lg transition-colors inline-flex items-center gap-2 cursor-pointer self-start sm:self-auto shrink-0 shadow-xs"
        >
          <span>{tAdmin("addPricePeriod")}</span>
          <FaPlus className="text-[10px]" />
        </button>
      </div>

      {/* Dynamic List of Price Periods */}
      {blocks.length === 0 ? (
        <div className="rounded-lg border border-dashed border-zinc-200 bg-zinc-50/60 p-6 text-center space-y-2">
          <p className="text-xs text-zinc-500">No price periods added yet.</p>
          <button
            type="button"
            onClick={handleAddPricePeriod}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#faf6ed] text-[#9f7d3b] border border-[#e8dcbf] rounded-lg text-xs font-semibold hover:bg-[#f2e8ce] cursor-pointer"
          >
            <span>Add Price Period</span>
            <FaPlus className="text-[10px]" />
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {blocks.map((block, blockIndex) => (
            <div
              key={block.id}
              className="rounded-xl border border-zinc-200 bg-zinc-50/40 p-4 sm:p-5 space-y-4"
            >
              {/* Period Header */}
              <div className="flex items-center justify-between border-b border-zinc-200/70 pb-3">
                <div className="flex items-center gap-2">
                  <FaCalendarAlt className="text-[#c5a059] text-xs" />
                  <span className="text-xs font-semibold uppercase tracking-wider text-zinc-800">
                    {tAdmin("pricePeriodIndex", { index: blockIndex + 1 })}
                  </span>
                </div>

                {blocks.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemovePricePeriod(block.id)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-medium text-red-600 bg-red-50 hover:bg-red-100 transition-colors cursor-pointer"
                    title={tCommon("remove")}
                  >
                    <FaTrash className="text-[10px]" />
                    <span>{tCommon("remove")}</span>
                  </button>
                )}
              </div>

              {/* Valid From & Valid Until Date Pickers */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-600 uppercase tracking-wider mb-1.5">
                    {tAdmin("validFrom")}
                  </label>
                  <input
                    type="date"
                    value={block.validFrom}
                    max={block.validUntil || undefined}
                    onChange={(e) =>
                      handleDateChange(block.id, "validFrom", e.target.value)
                    }
                    className="w-full px-3 py-2 bg-white border border-zinc-200 rounded-lg text-xs text-zinc-900 focus:outline-none focus:border-[#c5a059]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-zinc-600 uppercase tracking-wider mb-1.5">
                    {tAdmin("validUntil")}
                  </label>
                  <input
                    type="date"
                    value={block.validUntil}
                    min={block.validFrom || undefined}
                    onChange={(e) =>
                      handleDateChange(block.id, "validUntil", e.target.value)
                    }
                    className="w-full px-3 py-2 bg-white border border-zinc-200 rounded-lg text-xs text-zinc-900 focus:outline-none focus:border-[#c5a059]"
                  />
                </div>
              </div>

              {/* 5 Room Categories with Capacity & Editable Rate */}
              <div className="divide-y divide-zinc-200/70 rounded-lg border border-zinc-200 bg-white overflow-hidden">
                {block.rates.map((item, idx) => (
                  <div
                    key={item.roomType}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-3 px-4 py-3 items-center"
                  >
                    <div className="sm:col-span-5 flex items-center gap-2">
                      <span className="text-xs font-semibold text-zinc-500 w-5 shrink-0">
                        {idx + 1}-
                      </span>
                      <span className="text-xs font-medium text-zinc-900">
                        {translateDbTerm(tDb, item.roomType)}
                      </span>
                    </div>

                    <div className="sm:col-span-3 flex items-center gap-1.5">
                      <span className="text-[11px] font-medium text-zinc-500">
                        {tAdmin("capacityLabel")}
                      </span>
                      <span className="inline-flex items-center px-2 py-0.5 rounded bg-zinc-100 text-xs font-semibold text-zinc-800">
                        {item.capacity}
                      </span>
                    </div>

                    <div className="sm:col-span-4 flex items-center gap-2">
                      <label className="text-[11px] font-semibold text-zinc-600 shrink-0">
                        {tAdmin("rateLabel")}
                      </label>
                      <input
                        type="number"
                        min="0"
                        placeholder="0"
                        value={item.rate}
                        onChange={(e) =>
                          handleRateChange(block.id, item.roomType, e.target.value)
                        }
                        className="w-full px-3 py-1.5 bg-white border border-zinc-200 rounded-lg text-xs text-zinc-900 focus:outline-none focus:border-[#c5a059]"
                      />
                      <span className="text-[10px] font-semibold text-zinc-400 shrink-0">
                        SAR
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
