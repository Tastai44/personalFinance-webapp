import { Button } from '@/components/ui/button';

type EntryActionsProps = {
  submitting: boolean;
  onCancel: () => void;
  /** Leave out when adding: there is nothing to delete yet. */
  onDelete?: () => void;
};

export function EntryActions({ submitting, onCancel, onDelete }: EntryActionsProps) {
  return (
    <div className="mt-2 flex justify-end gap-2">
      {onDelete && (
        <Button
          type="button"
          variant="ghost"
          className="text-destructive mr-auto"
          disabled={submitting}
          onClick={onDelete}
        >
          Delete
        </Button>
      )}
      <Button type="button" variant="outline" disabled={submitting} onClick={onCancel}>
        Cancel
      </Button>
      <Button type="submit" disabled={submitting}>
        {submitting ? 'Saving…' : 'Save'}
      </Button>
    </div>
  );
}
