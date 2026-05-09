import type { Metadata } from 'next';
import CreatePostClient from './CreatePostClient';

export const metadata: Metadata = { title: '分享情報' };

export default function CreatePostPage() {
  return <CreatePostClient />;
}
