import { cn } from '@/lib/utils';
import { useEffect } from 'react';
import { useRecoilState } from 'recoil';

import { sideViewState } from '@chainlit/react-client';

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle
} from '@/components/ui/sheet';

import { useIsMobile } from '@/hooks/use-mobile';

import { Element } from './Elements';

type DesktopProps = {
  open: boolean;
  setOpen: (open: boolean) => void;
};

/**
 * Desktop right panel — a plain flex sibling to SidebarInset.
 * Width animates between 0 and 28rem via CSS transition.
 * Always mounted so the auto-open effect fires when the server pushes data.
 */
export function DesktopRightSidebar({ open, setOpen }: DesktopProps) {
  const [sideView, setSideView] = useRecoilState(sideViewState);
  const isCanvas = sideView?.title === 'canvas';

  // Server pushes content → auto-open panel
  useEffect(() => {
    if (sideView && !open) {
      setOpen(true);
    }
  }, [sideView]);

  // User collapses panel → clear sideView content
  useEffect(() => {
    if (!open && sideView) {
      setSideView(undefined);
    }
  }, [open]);

  return (
    <div
      className={cn(
        'hidden md:flex flex-col shrink-0 overflow-hidden border-l border-sidebar-border bg-sidebar text-sidebar-foreground',
        'transition-[width] duration-200 ease-linear',
        open ? 'w-[28rem]' : 'w-0 border-l-0'
      )}
    >
      {sideView ? (
        <div className="flex flex-col h-full w-[28rem] overflow-y-auto">
          <div
            id="side-view-title"
            className={cn(
              'text-lg font-semibold text-foreground px-6 py-4 shrink-0',
              isCanvas && 'absolute top-0 z-10 bg-transparent'
            )}
          >
            {isCanvas ? null : sideView.title}
          </div>
          <div
            id="side-view-content"
            className={cn(
              'flex flex-col flex-grow',
              isCanvas ? 'p-0' : 'gap-4 px-6 pb-4'
            )}
          >
            {sideView.elements.map((e) => (
              <Element key={e.id} element={e} />
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default function ElementSideView({ open, setOpen }: DesktopProps) {
  const [sideView, setSideView] = useRecoilState(sideViewState);
  const isMobile = useIsMobile();

  // Mobile: use Sheet (shown only when sideView is set)
  if (isMobile && sideView) {
    const isCanvas = sideView.title === 'canvas';
    return (
      <Sheet open onOpenChange={(isOpen) => !isOpen && setSideView(undefined)}>
        <SheetContent
          className={cn('md:hidden flex flex-col', isCanvas && 'p-0')}
        >
          {!isCanvas ? (
            <SheetHeader>
              <SheetTitle id="side-view-title">{sideView.title}</SheetTitle>
            </SheetHeader>
          ) : null}
          <div
            id="side-view-content"
            className={cn(
              'overflow-y-auto flex-grow flex flex-col',
              isCanvas ? 'p-0' : 'gap-4 mt-4'
            )}
          >
            {sideView.elements.map((e) => (
              <Element key={e.id} element={e} />
            ))}
          </div>
        </SheetContent>
      </Sheet>
    );
  }

  // Desktop: always render
  if (!isMobile) {
    return <DesktopRightSidebar open={open} setOpen={setOpen} />;
  }

  return null;
}
