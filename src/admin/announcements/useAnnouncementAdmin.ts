import { useState } from 'react';
import { toast } from 'sonner';
import { useAuth } from '../../common/auth/useAuth';
import { hasAdminScope } from '../../common/auth/permissions';
import { formErrorMessage } from '../../common/auth/formErrors';
import { useContent } from '../../common/content/ContentContext';
import type { Announcement } from '../../common/content/community';
import { isStreamUrl } from '../../common/content/livestream';
import { useConfirmation } from '../../common/components/useConfirmation';
import { errorMessage } from '../../common/lib/errors';
import type { AnnouncementEdit } from './announcementForm';
import { useAnnouncementDrafts } from './queries';

type Move = 'publish' | 'submit' | 'reject';

const moveMessages: Record<Move, [success: string, fallback: string]> = {
  publish: ['Announcement published.', 'Could not publish the announcement.'],
  submit: ['Submitted for approval.', 'Could not submit the announcement.'],
  reject: ['Announcement sent back to draft.', 'Could not reject the announcement.'],
};

/** Drafts, the editor and every action on the announcements admin page. */
export function useAnnouncementAdmin() {
  const confirm = useConfirmation();
  const { user, request } = useAuth();
  const { retryCommunity } = useContent();
  const canWrite = hasAdminScope(user, 'announcements:write');
  const canPublish = hasAdminScope(user, 'content:publish');
  const [editing, setEditing] = useState<Announcement | 'new' | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saveFailure, setSaveFailure] = useState<unknown>(null);
  // The announcement being read in full, so a reviewer can approve it from there.
  const [viewing, setViewing] = useState<Announcement | null>(null);
  const drafts = useAnnouncementDrafts(canWrite);
  const loadDrafts = () => drafts.query.refetch();

  function edit(target: Announcement | 'new' | null) {
    setError(null);
    setSaveFailure(null);
    setEditing(target);
  }

  async function uploadImage(image: File) {
    const form = new FormData();
    form.append('file', image);
    const result = await request<{ url: string }>(
      'uploads/images?folder=announcements',
      'POST',
      form,
    );
    if (!result || !isStreamUrl(result.url))
      throw new Error('The image upload returned an invalid URL.');
    return result.url;
  }

  async function save(values: AnnouncementEdit) {
    if (!editing || busy) return;
    setBusy(true);
    setError(null);
    setSaveFailure(null);
    try {
      let imageUrl = editing === 'new' ? null : editing.imageUrl;
      if (values.removeImage) imageUrl = null;
      if (values.image) imageUrl = await uploadImage(values.image);
      const body = {
        title: values.title,
        body: values.body,
        date: values.date || null,
        time: values.time || null,
        location: values.location || null,
        imageUrl,
        imageAlt: imageUrl ? values.imageAlt || null : null,
      };
      if (editing === 'new') await request<Announcement>('announcements', 'POST', body);
      else
        await request<Announcement>(
          `announcements/${encodeURIComponent(editing.id)}`,
          'PATCH',
          body,
        );
      setEditing(null);
      toast.success('Announcement draft saved.');
      await loadDrafts();
    } catch (failure) {
      setSaveFailure(failure);
      const message = formErrorMessage(failure, 'Could not save the draft.', [
        'title',
        'body',
        'date',
        'time',
        'location',
        'imageAlt',
      ]);
      setError(message);
      toast.error(message);
    } finally {
      setBusy(false);
    }
  }

  async function move(draft: Announcement, action: Move) {
    const [success, fallback] = moveMessages[action];
    setBusy(true);
    setError(null);
    try {
      await request(`announcements/${encodeURIComponent(draft.id)}/${action}`, 'POST');
      toast.success(success);
      await loadDrafts();
    } catch (failure) {
      toast.error(errorMessage(failure, fallback));
    } finally {
      setBusy(false);
    }
  }

  async function publish(draft: Announcement) {
    if (
      busy ||
      !(await confirm({
        message: `Publish "${draft.title}" for everyone to see?`,
        confirmLabel: 'Publish',
      }))
    )
      return;
    await move(draft, 'publish');
    retryCommunity();
  }

  async function remove(announcement: Announcement) {
    if (
      busy ||
      !(await confirm({
        message: `Delete "${announcement.title}"? This permanently removes its reactions and notifications, but not any linked event.`,
        confirmLabel: 'Delete',
      }))
    )
      return;
    setBusy(true);
    try {
      await request(`announcements/${encodeURIComponent(announcement.id)}`, 'DELETE');
      if (announcement.status !== 'PUBLISHED')
        drafts.setData((previous) => previous?.filter((item) => item.id !== announcement.id));
      else retryCommunity();
      toast.success('Announcement deleted.');
    } catch (failure) {
      toast.error(errorMessage(failure, 'Could not delete the announcement.'));
    } finally {
      setBusy(false);
    }
  }

  return {
    canWrite,
    canPublish,
    drafts: drafts.data ?? [],
    draftsLoading: drafts.query.isPending,
    draftsError: drafts.error,
    reloadDrafts: drafts.reload,
    editing,
    edit,
    busy,
    error,
    saveFailure,
    viewing,
    setViewing,
    save,
    move,
    publish,
    remove,
  };
}

export type AnnouncementAdmin = ReturnType<typeof useAnnouncementAdmin>;
