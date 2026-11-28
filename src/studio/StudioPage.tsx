import { defineConfig, Studio } from 'sanity'
import { structureTool } from 'sanity/structure'
import { dataset, projectId } from '../content/sanity'
import { editorialSchema } from './editorialSchema'
import { monthlyMessageSchema } from './monthlyMessageSchema'
import { newsletterSchema } from './newsletterSchema'
import './StudioPage.css'

export default function StudioPage() {
  const config = defineConfig({ name: 'church-editorial', title: 'Oasis of Life editorial', projectId, dataset, basePath: '/studio', plugins: [structureTool()], schema: { types: [editorialSchema, monthlyMessageSchema, newsletterSchema] } })
  return <div className="studio-container"><Studio config={config} /></div>
}
