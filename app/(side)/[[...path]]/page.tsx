import Side from '../../../components/Side';
import { routes } from '../../../lib/model';
import { notFound, redirect } from 'next/navigation';
export default async function Page({ params }: { params: Promise<{ path?: string[] }> }) {
  const path = (await params).path?.join('/');
  if (!path) redirect('/today');
  if (!routes.includes(path)) notFound();
  return <Side />;
}
