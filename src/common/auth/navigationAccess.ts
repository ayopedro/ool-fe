import type { AuthUser } from './api/auth';
import { hasAdminScope } from './permissions';

// These checks mirror the destination's access requirements, not authorization.
export function canSeeAdminLink(path: string, user: AuthUser | null): boolean {
  switch (path) {
    case '/admin':
    case '/admin/members':
      return (
        hasAdminScope(user, 'member:read') ||
        hasAdminScope(user, 'member:manage') ||
        hasAdminScope(user, 'member:delete')
      );
    case '/admin/fellowship-manual':
    case '/admin/sunday-school/manual':
      return hasAdminScope(user, 'manuals:manage');
    case '/admin/question-bank':
      return hasAdminScope(user, 'questions:pastor');
    case '/admin/quizzes':
      return hasAdminScope(user, 'quizzes:manage');
    case '/admin/trivia':
      return hasAdminScope(user, 'trivia:manage');
    case '/admin/newsletter':
      return hasAdminScope(user, 'newsletter:send');
    case '/admin/bulletins':
      return hasAdminScope(user, 'bulletins:write');
    case '/admin/devotionals':
      return hasAdminScope(user, 'devotionals:manage');
    case '/admin/testimonies':
      return hasAdminScope(user, 'testimonies:moderate');
    case '/admin/events':
      return hasAdminScope(user, 'events:write') || hasAdminScope(user, 'content:publish');
    case '/admin/departments':
      return [
        'departments:create',
        'departments:view',
        'departments:edit',
        'departments:archive',
        'departments:delete',
        'departments:manage-members',
      ].some((scope) => hasAdminScope(user, scope));
    case '/admin/fellowships':
      return hasAdminScope(user, 'fellowships:create') || hasAdminScope(user, 'fellowships:manage');
    case '/admin/reports':
      return hasAdminScope(user, 'reports:manage');
    case '/admin/families':
      return hasAdminScope(user, 'children:read');
    case '/admin/new-members':
      return hasAdminScope(user, 'newcomers:manage');
    case '/admin/church-settings':
      return hasAdminScope(user, 'settings:manage');
    case '/admin/access':
      return hasAdminScope(user, 'access:read');
    case '/admin/audit':
      return hasAdminScope(user, 'audit:read');
    case '/admin/groups':
      return (
        hasAdminScope(user, 'groups:write') ||
        hasAdminScope(user, 'groups:delete') ||
        hasAdminScope(user, 'groups:members:read') ||
        hasAdminScope(user, 'groups:members:write')
      );
    case '/admin/announcements':
      return hasAdminScope(user, 'announcements:write') || hasAdminScope(user, 'content:publish');
    case '/admin/email-settings':
      return hasAdminScope(user, 'email-settings:manage');
    case '/admin/livestream':
      return hasAdminScope(user, 'livestream:manage');
    case '/admin/homepage':
      return hasAdminScope(user, 'homepage:manage');
    case '/admin/declarations':
      return hasAdminScope(user, 'declarations:manage');
    case '/admin/help-bank':
      return hasAdminScope(user, 'helpbank:moderate');
    default:
      return true;
  }
}
