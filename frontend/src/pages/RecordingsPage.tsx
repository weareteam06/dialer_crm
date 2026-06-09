import { useEffect, useState } from 'react';
import DataTable from '../components/DataTable';
import PageHeader from '../components/PageHeader';
import { recordingsApi } from '../api/endpoints';
import type { Recording } from '../types/domain';

export default function RecordingsPage() {
  const [recordings, setRecordings] = useState<Recording[]>([]);
  useEffect(() => { recordingsApi.list().then((res) => setRecordings(res.data)); }, []);

  return (
    <>
      <PageHeader title="Call Recordings" />
      <DataTable rows={recordings} columns={[
        { label: 'ID', render: (r) => r.id },
        { label: 'Call', render: (r) => r.callId },
        { label: 'File Path', render: (r) => r.filePath },
        { label: 'Duration', render: (r) => r.duration || 0 },
        { label: 'Size', render: (r) => r.size || 0 }
      ]} />
    </>
  );
}
