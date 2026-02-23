import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from '@/components/ui/tooltip';

import { Sidebar } from '../icons/Sidebar';

type Props = {
  open: boolean;
  onToggle: () => void;
};

export default function RightSidebarTrigger({ open, onToggle }: Props) {
  const handleClick = () => {
    // When the sidebar is being opened, notify the backend so it can
    // re-push the current sidebar content (e.g. Parts List).
    if (!open) {
      window.postMessage({ type: 'sidebar_opened' }, '*');
    }
    onToggle();
  };

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            id="right-sidebar-trigger-button"
            onClick={handleClick}
            size="icon"
            variant="ghost"
            className="text-muted-foreground hover:text-muted-foreground"
          >
            {/* Mirror the sidebar icon horizontally for right-side affordance */}
            <Sidebar className="!size-6 scale-x-[-1]" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          <p>{open ? 'Close Parts List' : 'Open Parts List'}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
