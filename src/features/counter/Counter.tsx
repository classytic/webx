import { useWxtStorageItem, useBadge, clickCount } from '@/webx';
import { Button, Card } from '@/components';

export function Counter() {
  const [count, setCount, { isLoading }] = useWxtStorageItem<number>(clickCount);
  const { setText: setBadgeText } = useBadge();

  async function handleIncrement() {
    const newCount = count + 1;
    await setCount(newCount);
    // Optimistic update of badge is handled by storage watcher in background usually,
    // but here we can do it locally for instant feedback if needed.
    // However, if background watches storage, we don't need this line!
    // But let's keep it for immediate UI feedback.
    setBadgeText(newCount.toString());
  }

  return (
    <Card 
      className="space-y-4 p-4"
    >
      <div className="text-center">
        <div className="text-4xl font-bold tabular-nums">
          {isLoading ? '...' : count}
        </div>
        <div className="mt-1 text-xs text-muted-foreground">
          Persisted via WXT Storage (Feature Component)
        </div>
      </div>

      <Button
        variant="default"
        onClick={handleIncrement}
        disabled={isLoading}
        className="w-full"
      >
        <div className="flex items-center justify-center gap-2">
          <span>➕</span>
          Increment Counter
        </div>
      </Button>
    </Card>
  );
}
