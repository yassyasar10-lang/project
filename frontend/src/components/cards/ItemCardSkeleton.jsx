import React from 'react';

export default function ItemCardSkeleton() {
  return (
    <div className="glass-card rounded-3xl overflow-hidden relative flex flex-col h-[400px] animate-pulse">
      {/* Image Skeleton */}
      <div className="h-44 w-full bg-slate-200 dark:bg-slate-800" />

      {/* Content Skeleton */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div className="space-y-3">
          <div className="h-5 bg-slate-200 dark:bg-slate-800 rounded-lg w-3/4" />
          <div className="space-y-1.5">
            <div className="h-3.5 bg-slate-200 dark:bg-slate-800 rounded-lg w-full" />
            <div className="h-3.5 bg-slate-200 dark:bg-slate-800 rounded-lg w-5/6" />
          </div>
        </div>

        <div className="pt-3 border-t border-slate-200/50 dark:border-slate-800/50 space-y-2">
          <div className="h-3.5 bg-slate-200 dark:bg-slate-800 rounded-lg w-1/2" />
          <div className="flex justify-between items-center">
            <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded-lg w-1/3" />
            <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-lg w-16" />
          </div>
        </div>
      </div>
    </div>
  );
}
