import { services } from '../data/site'
import { monthlyMessageImage, posts, publishedEvent } from '../data/homeContent'
import type { Content } from './schema'

export const initialContent: Content = {
  livestream: { url: '', enabled: false },
  recordings: [],
  pastorDesk: [],
  devotionals: [],
  hymns: [],
  declarations: [],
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
  groups: [],
  departments: [],
  services: services.map((service, index) => ({
    id: `service-${index + 1}`, name: service.name, day: service.day, times: service.times.join('\n'), where: service.where, online: service.online.join('\n'),
  })),
}
