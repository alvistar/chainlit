import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useRecoilValue } from 'recoil';

import { sideViewState, useAuth, useConfig } from '@chainlit/react-client';

import ElementSideView from '@/components/ElementSideView';
import LeftSidebar from '@/components/LeftSidebar';
import { TaskList } from '@/components/Tasklist';
import { Header } from '@/components/header';
import RightSidebarTrigger from '@/components/header/RightSidebarTrigger';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';

import { userEnvState } from 'state/user';

type Props = {
  children: JSX.Element;
};

/**
 * Inner layout — no SidebarProvider here.
 * Right sidebar open state is plain React state so the Header is always
 * above the content row and never scrolls away.
 */
function InnerLayout({
  children,
  sideView
}: {
  children: JSX.Element;
  sideView: boolean;
}) {
  const [rightOpen, setRightOpen] = useState(false);

  return (
    <div className="flex flex-col h-full w-full">
      <Header
        rightAction={
          <RightSidebarTrigger
            open={rightOpen}
            onToggle={() => setRightOpen((v) => !v)}
          />
        }
      />
      <div className="flex flex-row flex-grow overflow-hidden">
        <SidebarInset className="flex flex-col min-w-0 overflow-hidden min-h-0">
          <div className="flex flex-row flex-grow overflow-hidden">
            {children}
          </div>
          {!sideView && <TaskList isMobile={false} />}
        </SidebarInset>
        <ElementSideView open={rightOpen} setOpen={setRightOpen} />
      </div>
    </div>
  );
}

/** Reads the outer (left) sidebar state and renders the full page layout. */
function PageLayout({ children }: Props) {
  const { config } = useConfig();
  const { data } = useAuth();
  const userEnv = useRecoilValue(userEnvState);
  const sideView = useRecoilValue(sideViewState);

  if (config?.userEnv) {
    for (const key of config.userEnv || []) {
      if (!userEnv[key]) return <Navigate to="/env" />;
    }
  }

  const historyEnabled = config?.dataPersistence && data?.requireLogin;

  const inner = <InnerLayout sideView={!!sideView}>{children}</InnerLayout>;

  return historyEnabled ? (
    <>
      <LeftSidebar />
      <SidebarInset className="max-h-svh">{inner}</SidebarInset>
    </>
  ) : (
    <div className="h-screen w-screen flex">{inner}</div>
  );
}

const Page = ({ children }: Props) => {
  const { config } = useConfig();

  return (
    <SidebarProvider
      defaultOpen={config?.ui.default_sidebar_state !== 'closed'}
    >
      <PageLayout>{children}</PageLayout>
    </SidebarProvider>
  );
};

export default Page;
