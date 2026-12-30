import { useSearchParams } from 'react-router-dom';
import { Loading } from '../../../common/components/Loading';
import { audienceFrom } from '../../../common/devotionals/api/devotionals';
import { useDevotional } from '../../../common/devotionals/queries';
import { DevotionalArticle } from './DevotionalArticle';
import { OpenHeavensCard } from './OpenHeavensCard';

/** Today's devotional, or the way to the official app when there is none or it can't load. */
export function TodaysDevotional() {
  const [params] = useSearchParams();
  const { data, isPending } = useDevotional(undefined, audienceFrom(params));
  if (isPending) return <Loading>Loading today’s devotional…</Loading>;
  if (!data?.devotional) return <OpenHeavensCard />;
  return <DevotionalArticle devotional={data.devotional} today={data.date} />;
}
