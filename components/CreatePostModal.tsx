
import React, { useState } from 'react';
import { Post, PostType } from '../types';
import { XIcon } from './icons';

interface CreatePostModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddPost: (post: Omit<Post, 'id' | 'location' | 'timestamp' | 'likes'>) => void;
  author: string;
}

export const CreatePostModal: React.FC<CreatePostModalProps> = ({ isOpen, onClose, onAddPost, author }) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [type, setType] = useState<PostType>(PostType.Discussion);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      alert("Title and content cannot be empty.");
      return;
    }
    onAddPost({ title, content, author, type });
    // Reset form and close
    setTitle('');
    setContent('');
    setType(PostType.Discussion);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-2xl w-full max-w-lg relative animate-fade-in-up">
        <button onClick={onClose} className="absolute top-3 right-3 text-gray-500 hover:text-gray-800 dark:hover:text-gray-200 transition-colors">
          <XIcon className="w-6 h-6" />
        </button>
        <div className="p-6">
          <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">Create a New Post</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="post-type" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Post Type</label>
              <select id="post-type" value={type} onChange={(e) => setType(e.target.value as PostType)} className="mt-1 block w-full bg-gray-50 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm p-2.5">
                {Object.values(PostType).map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
             <div>
              <label htmlFor="post-title" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Title</label>
              <input type="text" id="post-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="What's happening?" className="mt-1 block w-full bg-gray-50 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm p-2.5" />
            </div>
            <div>
              <label htmlFor="post-content" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Content</label>
              <textarea id="post-content" value={content} onChange={(e) => setContent(e.target.value)} rows={4} placeholder="Share more details..." className="mt-1 block w-full bg-gray-50 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm p-2.5"></textarea>
            </div>
             <div>
                <span className="block text-sm font-medium text-gray-700 dark:text-gray-300">Posting as</span>
                <p className="mt-1 text-sm text-gray-900 dark:text-white font-medium">{author}</p>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 dark:text-gray-200 dark:bg-gray-600 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700">Cancel</button>
              <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">Post</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
