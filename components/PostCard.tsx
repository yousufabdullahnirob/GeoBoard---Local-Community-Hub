
import React, { useState } from 'react';
import { Post, PostType } from '../types';
import { HeartIcon, MessageSquareIcon, CalendarIcon, AlertTriangleIcon } from './icons';

interface PostCardProps {
  post: Post;
}

const PostTypeDetails = {
  [PostType.Discussion]: {
    Icon: MessageSquareIcon,
    color: 'text-blue-500',
    bgColor: 'bg-blue-100 dark:bg-blue-900/50',
  },
  [PostType.Event]: {
    Icon: CalendarIcon,
    color: 'text-purple-500',
    bgColor: 'bg-purple-100 dark:bg-purple-900/50',
  },
  [PostType.Alert]: {
    Icon: AlertTriangleIcon,
    color: 'text-red-500',
    bgColor: 'bg-red-100 dark:bg-red-900/50',
  },
};

export const PostCard: React.FC<PostCardProps> = ({ post }) => {
  const [likes, setLikes] = useState(post.likes);
  const [isLiked, setIsLiked] = useState(false);

  const handleLike = () => {
    if (isLiked) {
      setLikes(likes - 1);
    } else {
      setLikes(likes + 1);
    }
    setIsLiked(!isLiked);
  };

  const { Icon, color, bgColor } = PostTypeDetails[post.type];

  const timeAgo = (timestamp: number): string => {
    const seconds = Math.floor((new Date().getTime() - timestamp) / 1000);
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + " years ago";
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + " months ago";
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + " days ago";
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + " hours ago";
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + " minutes ago";
    return Math.floor(seconds) + " seconds ago";
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden transition-transform duration-300 hover:scale-[1.02] hover:shadow-xl">
      <div className={`p-4 ${bgColor}`}>
        <div className="flex items-center gap-3">
          <Icon className={`w-6 h-6 ${color}`} />
          <span className={`font-bold text-sm ${color}`}>{post.type}</span>
        </div>
      </div>
      <div className="p-5">
        <h3 className="text-xl font-bold mb-2 text-gray-900 dark:text-white">{post.title}</h3>
        <p className="text-gray-600 dark:text-gray-300 mb-4">{post.content}</p>
        <div className="flex justify-between items-center text-sm text-gray-500 dark:text-gray-400">
          <div>
            <p className="font-semibold">{post.author}</p>
            <p>{timeAgo(post.timestamp)}</p>
          </div>
          <button
            onClick={handleLike}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full hover:bg-red-100 dark:hover:bg-red-900/50 transition-colors"
          >
            <HeartIcon className={`w-5 h-5 transition-colors ${isLiked ? 'text-red-500 fill-current' : 'text-gray-500'}`} />
            <span>{likes}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
