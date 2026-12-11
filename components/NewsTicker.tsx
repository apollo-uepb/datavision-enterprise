'use client';

import React from 'react';
import { Radio } from 'lucide-react';
import { TICKER_ITEMS } from '@/data/mockData';

export default function NewsTicker() {
  return (
    <div className="bg-ticker-green text-on-ticker-green px-4 py-1.5 flex items-center gap-3 border-b border-primary-muted/40 overflow-hidden shrink-0">
      <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-xs bg-deep-forest-green border border-primary-muted shrink-0">
        <Radio className="w-3 h-3 text-risk-low" aria-hidden="true" />
        <span className="font-mono text-[11px] font-semibold text-primary-soft uppercase">
          BOLETIM
        </span>
      </div>

      <div className="ticker-wrap flex-1 overflow-hidden">
        <div className="ticker-track items-center gap-8">
          {[0, 1].map((dupIdx) => (
            <div
              key={dupIdx}
              aria-hidden={dupIdx === 1}
              className="flex items-center gap-4 whitespace-nowrap pr-8 text-[12px] font-bold"
            >
              {TICKER_ITEMS.map((item, idx) => (
                <React.Fragment key={idx}>
                  <span>
                    <strong className="text-primary-soft">{item.prefix}</strong> {item.text}
                  </span>
                  {idx < TICKER_ITEMS.length - 1 && (
                    <span className="text-primary-soft" aria-hidden="true">
                      •
                    </span>
                  )}
                </React.Fragment>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
