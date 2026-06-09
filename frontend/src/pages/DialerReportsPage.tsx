import { useEffect, useState } from 'react';
import { dialerApi } from '../api/endpoints';
import DataTable from '../components/DataTable';
import PageHeader from '../components/PageHeader';
import type { AgentProductivity, CampaignPerformance } from '../types/domain';

export default function DialerReportsPage() {
  const [agents, setAgents] = useState<AgentProductivity[]>([]);
  const [campaigns, setCampaigns] = useState<CampaignPerformance[]>([]);

  useEffect(() => {
    dialerApi.agentProductivity().then((res) => setAgents(res.data));
    dialerApi.campaignPerformance().then((res) => setCampaigns(res.data));
  }, []);

  return (
    <>
      <PageHeader title="Advanced Dialer Reports" />
      <DataTable rows={agents} columns={[
        { label: 'Agent', render: (a) => a.username },
        { label: 'Calls', render: (a) => a.calls },
        { label: 'Sales', render: (a) => a.sales },
        { label: 'Talk Time', render: (a) => a.talkTime },
        { label: 'Wait Time', render: (a) => a.waitTime },
        { label: 'Conversion', render: (a) => `${(a.conversionRatio * 100).toFixed(1)}%` }
      ]} />
      <div style={{ height: 16 }} />
      <DataTable rows={campaigns} columns={[
        { label: 'Campaign', render: (c) => c.campaignName },
        { label: 'Attempts', render: (c) => c.attempts },
        { label: 'Connected', render: (c) => c.connected },
        { label: 'Sales', render: (c) => c.sales },
        { label: 'Connection', render: (c) => `${(c.connectionRatio * 100).toFixed(1)}%` },
        { label: 'Conversion', render: (c) => `${(c.conversionRatio * 100).toFixed(1)}%` },
        { label: 'Abandon', render: (c) => `${(c.abandonRate * 100).toFixed(1)}%` },
        { label: 'AHT', render: (c) => c.averageHandlingTime.toFixed(0) }
      ]} />
    </>
  );
}
