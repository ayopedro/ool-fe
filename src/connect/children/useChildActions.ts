import { toast } from 'sonner';
import { useAuth } from '../../common/auth/useAuth';
import { CHILDREN_KEY } from '../../common/children/queries';
import type { Child } from '../../common/children/types';
import { queryClient } from '../../common/lib/queryClient';
import type { ChildValues } from './childForm';

const refresh = () => queryClient.invalidateQueries({ queryKey: CHILDREN_KEY });

/** What a parent can do with the children on their profile. Each call throws on failure. */
export function useChildActions() {
  const { request } = useAuth();
  return {
    async add(values: ChildValues) {
      const child = await request<Child>('children', 'POST', values);
      await refresh();
      toast.success(`${child.firstName} was added to your profile.`);
    },
    async update(id: string, values: ChildValues) {
      const child = await request<Child>(`children/${id}`, 'PATCH', values);
      await refresh();
      toast.success(`${child.firstName}'s details were saved.`);
    },
    async remove(child: Child) {
      await request(`children/${child.id}`, 'DELETE');
      await refresh();
      toast.success(`${child.firstName} was taken off your profile.`);
    },
    async addGuardian(child: Child, member: { id: string; name: string }) {
      await request(`children/${child.id}/guardians`, 'POST', { memberId: member.id });
      await refresh();
      toast.success(`${member.name} can now see and update ${child.firstName}'s details.`);
    },
    async invite(child: Child, email: string) {
      const result = await request<{ status: 'invited' | 'requested' }>(
        `children/${child.id}/invite`,
        'POST',
        { email },
      );
      await refresh();
      toast.success(
        result.status === 'requested'
          ? `That email already has an account, so we've asked them to confirm they're ${child.firstName}.`
          : `We've emailed ${child.firstName} a link to set up their account. They stay in your family.`,
      );
    },
    async cancelLink(child: Child) {
      await request(`children/link-requests/${child.id}`, 'DELETE');
      await refresh();
      toast.success('Request taken back.');
    },
  };
}
