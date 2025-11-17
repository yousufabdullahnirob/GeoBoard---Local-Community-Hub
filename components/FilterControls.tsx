
import React from 'react';
import { PostType } from '../types';

interface FilterControlsProps {
  radius: number;
  onRadiusChange: (radius: number) => void;
  postType: PostType | 'all';
  onPostTypeChange: (type: PostType | 'all') => void;
  searchTerm: string;
  onSearchTermChange: (term: string) => void;
}

export const FilterControls: React.FC<FilterControlsProps> = ({
  radius,
  onRadiusChange,
  postType,
  onPostTypeChange,
  searchTerm,
  onSearchTermChange,
}) => {
  return (
    <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md mb-6 sticky top-4 z-10">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Radius Slider */}
        <div className="flex flex-col">
          <label htmlFor="radius" className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Search Radius: <span className="font-bold text-blue-600 dark:text-blue-400">{radius} km</span>
          </label>
          <input
            id="radius"
            type="range"
            min="1"
            max="50"
            value={radius}
            onChange={(e) => onRadiusChange(parseInt(e.target.value, 10))}
            className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer"
          />
        </div>
        
        {/* Post Type Select */}
        <div className="flex flex-col">
          <label htmlFor="postType" className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Post Type
          </label>
          <select
            id="postType"
            value={postType}
            onChange={(e) => onPostTypeChange(e.target.value as PostType | 'all')}
            className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 p-2.5"
          >
            <option value="all">All Types</option>
            {Object.values(PostType).map((type) => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>
        
        {/* Search Input */}
        <div className="flex flex-col">
          <label htmlFor="search" className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Search Posts
          </label>
          <input
            id="search"
            type="text"
            placeholder="e.g., street festival, lost cat"
            value={searchTerm}
            onChange={(e) => onSearchTermChange(e.target.value)}
            className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 p-2.5"
          />
        </div>
      </div>
    </div>
  );
};
