import React, { useState, useEffect, useMemo } from 'react';
import { useLocation } from './hooks/useLocation';
import { PostCard } from './components/PostCard';
import { FilterControls } from './components/FilterControls';
import { CreatePostModal } from './components/CreatePostModal';
import { AiSuggestions } from './components/AiSuggestions';
import { MapView } from './components/MapView';
import { AuthScreen } from './components/LoginScreen';
import { MapPinIcon, PlusIcon } from './components/icons';
import type { Post } from './types';
import { PostType } from './types';
import { calculateDistance, generateRandomPoint } from './utils/geo';
import { getCurrentUser, logout, User } from './services/authService';

const DUMMY_POST_DATA_SRC = [
  { title: "Community Garden Meetup", content: "Join us this Saturday to help plant new vegetables!", type: PostType.Event },
  { title: "Lost Cat: Mittens", content: "Black and white tuxedo cat, very friendly. Last seen near Oak Street.", type: PostType.Alert },
  { title: "Best coffee shop?", content: "New to the area, looking for recommendations for the best coffee!", type: PostType.Discussion },
  { title: "Road Closure on Main St", content: "Main Street will be closed for a parade this weekend from 9am to 2pm.", type: PostType.Alert },
  { title: "Summer Jazz Festival", content: "Free jazz music in the park every Friday night in July.", type: PostType.Event },
];

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => getCurrentUser());
  const [locationRequested, setLocationRequested] = useState(!!getCurrentUser());
  const { location, error: locationError, loading: locationLoading, refetch: refetchLocation } = useLocation(locationRequested);
  
  const [posts, setPosts] = useState<Post[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [filters, setFilters] = useState({
    radius: 10, // in km
    postType: 'all' as PostType | 'all',
    searchTerm: '',
  });

  useEffect(() => {
    if (location) {
      const generatedPosts: Post[] = Array.from({ length: 15 }).map((_, i) => {
        const template = DUMMY_POST_DATA_SRC[i % DUMMY_POST_DATA_SRC.length];
        return {
          id: `post-${Date.now()}-${i}`,
          author: `User${Math.floor(Math.random() * 1000)}`,
          type: template.type,
          title: template.title,
          content: template.content,
          location: generateRandomPoint(location, filters.radius * 0.8),
          timestamp: Date.now() - Math.random() * 1000 * 60 * 60 * 24 * 7,
          likes: Math.floor(Math.random() * 100),
        };
      });
      setPosts(generatedPosts);
    }
  }, [location, filters.radius]);

  const filteredPosts = useMemo(() => {
    if (!location) return [];
    return posts
      .filter(post => calculateDistance(location, post.location) <= filters.radius)
      .filter(post => filters.postType === 'all' || post.type === filters.postType)
      .filter(post => {
        const searchTermLower = filters.searchTerm.toLowerCase();
        return (
          post.title.toLowerCase().includes(searchTermLower) ||
          post.content.toLowerCase().includes(searchTermLower) ||
          post.author.toLowerCase().includes(searchTermLower)
        );
      })
      .sort((a, b) => b.timestamp - a.timestamp);
  }, [posts, filters, location]);

  const handleAddPost = (newPostData: Omit<Post, 'id' | 'location' | 'timestamp' | 'likes'>) => {
    if (!location) return;
    const newPost: Post = {
      ...newPostData,
      id: `post-${Date.now()}`,
      location: location,
      timestamp: Date.now(),
      likes: 0,
    };
    setPosts([newPost, ...posts]);
  };
  
  const handleAuthSuccess = (user: User) => {
    setCurrentUser(user);
    setLocationRequested(true);
  };

  const handleLogout = () => {
    logout();
    setCurrentUser(null);
    setLocationRequested(false);
    setPosts([]);
  };

  return (
    <div className="min-h-screen">
      <header className="bg-white dark:bg-gray-800 shadow-md sticky top-0 z-20">
        <div className="max-w-4xl mx-auto p-4 flex justify-between items-center">
            <div className="flex items-center gap-3">
                <MapPinIcon className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">GeoBoard</h1>
            </div>
            {currentUser && (
                <div className="flex items-center gap-4">
                    <span className="text-sm text-gray-600 dark:text-gray-300 hidden sm:block">{currentUser.email}</span>
                    <button 
                        onClick={handleLogout}
                        className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline"
                    >
                        Logout
                    </button>
                </div>
            )}
        </div>
      </header>
      <main>
        {!currentUser ? (
          <AuthScreen onAuthSuccess={handleAuthSuccess} />
        ) : locationLoading ? (
          <div className="flex flex-col items-center justify-center h-[calc(100vh-80px)] text-gray-500">
            <MapPinIcon className="w-12 h-12 animate-pulse-fast" />
            <p className="mt-4 text-lg">Finding your location...</p>
          </div>
        ) : locationError ? (
          <div className="flex flex-col items-center justify-center h-[calc(100vh-80px)] text-red-500 text-center p-4">
            <MapPinIcon className="w-12 h-12 mb-4" />
            <h2 className="text-xl font-bold">Location Error</h2>
            <p>{locationError}</p>
            <button 
              onClick={refetchLocation} 
              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Try Again
            </button>
          </div>
        ) : location ? (
          <div className="max-w-4xl mx-auto p-4">
            <MapView 
              center={location}
              posts={filteredPosts}
              radius={filters.radius}
            />
            <FilterControls
              radius={filters.radius}
              onRadiusChange={(r) => setFilters(f => ({ ...f, radius: r }))}
              postType={filters.postType}
              onPostTypeChange={(t) => setFilters(f => ({ ...f, postType: t }))}
              searchTerm={filters.searchTerm}
              onSearchTermChange={(s) => setFilters(f => ({ ...f, searchTerm: s }))}
            />
            <AiSuggestions location={location} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredPosts.length > 0 ? (
                filteredPosts.map(post => <PostCard key={post.id} post={post} />)
              ) : (
                <div className="md:col-span-2 text-center py-12 text-gray-500">
                  <h3 className="text-xl font-semibold">No posts found</h3>
                  <p>Try expanding your search radius or changing filters.</p>
                </div>
              )}
            </div>
          </div>
        ) : null}
      </main>
      
      {currentUser && location && (
        <>
            <button
                onClick={() => setIsModalOpen(true)}
                className="fixed bottom-6 right-6 bg-blue-600 hover:bg-blue-700 text-white rounded-full p-4 shadow-lg transition-transform hover:scale-110"
                aria-label="Create new post"
            >
                <PlusIcon className="w-8 h-8" />
            </button>
            <CreatePostModal 
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onAddPost={handleAddPost}
                author={currentUser.email}
            />
        </>
      )}
    </div>
  );
};

export default App;