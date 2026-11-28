import { groups, departments, services, type Group } from '../data/site'
import { communityPhoto, worshipPhoto, monthlyMessageImage, posts, publishedEvent } from '../data/homeContent'
import type { Content } from './schema'

const groupPhotos: Record<string, string> = {
  'mens-fellowship': 'https://images.pexels.com/photos/17026872/pexels-photo-17026872.jpeg?auto=compress&cs=tinysrgb&w=1200',
  'womens-ministry': 'https://images.pexels.com/photos/6860493/pexels-photo-6860493.jpeg?auto=compress&cs=tinysrgb&w=1200',
  youth: 'https://images.pexels.com/photos/6140652/pexels-photo-6140652.jpeg?auto=compress&cs=tinysrgb&w=1200',
  children: 'https://images.pexels.com/photos/5621962/pexels-photo-5621962.jpeg?auto=compress&cs=tinysrgb&w=1200',
  sports: 'https://images.pexels.com/photos/5553089/pexels-photo-5553089.jpeg?auto=compress&cs=tinysrgb&w=1200',
}

function ministryEntry(item: Group, index: number) {
  return {
    id: item.slug, name: item.name, tagline: item.tagline, description: item.description,
    meets: item.meets, leader: item.leader, activities: item.activities.join('\n'), hue: String(item.hue),
    image: index % 2 ? worshipPhoto : communityPhoto,
  }
}

export const initialContent: Content = {
  livestream: { url: '', enabled: false },
  recordings: [],
  pastorDesk: [{
    id: 'pastor-sample', title: 'A word from the pastor (sample)', date: '2026-01-01',
    excerpt: 'A placeholder for a message from the pastor.', body: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Replace this sample with a message from the pastor.', url: '', image: '',
  }],
  devotionals: [{
    id: 'devotional-sample', title: 'A moment in the Word (sample)', date: '2026-01-01',
    excerpt: 'A placeholder for a devotional from the church.', body: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Replace this sample with a devotional the church has permission to share.', url: '', image: '',
  }],
  hymns: [{
    id: 'hymn-example', title: 'Amazing Grace (example)',
    url: 'https://hymnary.org/text/amazing_grace_how_sweet_the_sound',
  }],
  declarations: [{
    id: 'declaration-example', title: 'Example declaration (placeholder)',
    body: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Replace this sample with the church’s own declaration.',
  }],
  posts: posts.map((post, index) => ({
    id: `post-${index + 1}`, title: post.title, date: post.dateTime, excerpt: post.excerpt,
    body: '', url: post.url, image: post.image,
  })),
  events: [{
    id: 'easter-2026', title: publishedEvent.title, date: publishedEvent.dateTime,
    times: publishedEvent.times, description: '',
  }],
  messages: [{
    id: 'message-1', title: 'Message for the month',
    description: 'The church’s previously published notice: mass evangelism on 30 May 2026.',
    image: monthlyMessageImage,
  }],
  groups: groups.map((group, index) => {
    const photo = groupPhotos[group.slug]
    return {
      ...ministryEntry(group, index),
      audience: group.audience ?? '',
      access: group.slug === 'children' ? 'information-only' : '',
      ...(photo ? { image: photo } : {}),
    }
  }),
  departments: departments.map(ministryEntry),
  services: services.map((service, index) => ({
    id: `service-${index + 1}`, name: service.name, times: service.times.join('\n'), where: service.where,
  })),
}
