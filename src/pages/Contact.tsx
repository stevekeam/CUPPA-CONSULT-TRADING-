import { Contact as ContactContent } from '../App'

export default function Contact({ preselect }: { preselect: string }) {
  return <ContactContent preselect={preselect} />
}
