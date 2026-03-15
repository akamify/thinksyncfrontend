// components/listing/AddOnSection.tsx
import React, { useState, useMemo } from 'react';
import Icon from '@/components/ui/AppIcon';
import type { AddOnItem } from '@/types/listing';

interface AddOnSectionProps {
  addOns: AddOnItem[];
  onAdd?: (item: AddOnItem, qty: number) => void;
}

const rupee = (n: number) => `₹${n.toLocaleString('en-IN')}`;

const AddOnSection: React.FC<AddOnSectionProps> = ({ addOns, onAdd = () => {} }) => {
  const initialQtys = useMemo(() => addOns.reduce<Record<string, number>>((acc, a) => {
    acc[a.id] = 1;
    return acc;
  }, {}), [addOns]);

  const [qtys, setQtys] = useState<Record<string, number>>(initialQtys);
  const [loading, setLoading] = useState<Record<string, boolean>>({});

  const handleQtyChange = (id: string, value: number, max?: number) => {
    const qty = Math.max(1, Math.min(max ?? 999, Math.floor(value) || 1));
    setQtys((s) => ({ ...s, [id]: qty }));
  };

  const handleAdd = async (item: AddOnItem) => {
    const qty = qtys[item.id] ?? 1;
    setLoading((s) => ({ ...s, [item.id]: true }));
    try {
      await Promise.resolve(); // placeholder for API/cart call
      onAdd(item, qty);
    } finally {
      setLoading((s) => ({ ...s, [item.id]: false }));
    }
  };

  if (!addOns || addOns.length === 0) return null;

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-heading text-2xl font-semibold text-foreground">Optional Add-Ons</h2>
        <p className="text-sm text-muted-foreground">Add extra services (projector, conference room hours, extra desks) to your booking.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {addOns.map((addon) => {
          const qty = qtys[addon.id] ?? 1;
          const max = addon.maxQuantity ?? 10;

          return (
            <div key={addon.id} className="flex flex-col justify-between rounded-lg border border-border bg-card p-4 shadow-sm">
              <div className="flex items-start space-x-3">
                <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10">
                  <Icon name={(addon.icon as any) ?? 'PlusCircleIcon'} size={18} className="text-primary" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <h3 className="font-body text-sm font-medium text-foreground">{addon.name}</h3>
                    <div className="text-right">
                      <div className="text-sm font-semibold">{rupee(addon.price)}</div>
                      <div className="text-xs text-muted-foreground">{addon.pricingModel.toLowerCase()}</div>
                    </div>
                  </div>

                  {addon.description && <p className="mt-2 text-xs text-muted-foreground line-clamp-2">{addon.description}</p>}

                  <div className="mt-2 flex items-center gap-2">
                    {addon.linkedUnitType && <span className="inline-flex items-center rounded-md bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">{addon.linkedUnitType.replace('_', ' ')}</span>}
                    <span className="inline-flex items-center rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground">Max {max}</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <label htmlFor={`qty-${addon.id}`} className="text-xs text-muted-foreground">Qty</label>
                  <input
                    id={`qty-${addon.id}`}
                    type="number"
                    min={1}
                    max={max}
                    value={qty}
                    onChange={(e) => handleQtyChange(addon.id, Number(e.target.value), max)}
                    className="w-20 rounded-md border border-border bg-transparent px-2 py-1 text-sm focus:outline-none"
                  />
                </div>

                <button
                  onClick={() => handleAdd(addon)}
                  disabled={loading[addon.id]}
                  className="inline-flex items-center rounded-md bg-primary px-3 py-1 text-sm font-medium text-white transition hover:bg-primary/90 disabled:opacity-60"
                >
                  {loading[addon.id] ? 'Adding...' : 'Add to cart'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default AddOnSection;
