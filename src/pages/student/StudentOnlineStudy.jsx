import React, { useState, useEffect } from 'react';
import { API_URL } from '../../productionLink/productionLink';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';

const API_BASE = API_URL;

const StudentOnlineStudy = () => {
    const [videos, setVideos] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedSubject, setSelectedSubject] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [playingVideo, setPlayingVideo] = useState(null);

    useEffect(() => {
        fetchVideos();
        fetchSubjects();
    }, []);

    const fetchVideos = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE}/api/student/online-study/videos`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            if (response.ok) {
                const data = await response.json();
                setVideos(data.videos || []);
            }
        } catch (error) {
            console.error('Error fetching videos:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchSubjects = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE}/api/student/online-study/subjects`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            if (response.ok) {
                const data = await response.json();
                setSubjects(data.subjects || []);
            }
        } catch (error) {
            console.error('Error fetching subjects:', error);
        }
    };

    const getVideoSrc = (video) => {
        if (video.video_path) {
            const pathParts = video.video_path.split('/');
            const filename = pathParts[pathParts.length - 1];
            const subjectFolder = pathParts[pathParts.length - 2];
            return `${API_BASE}/api/library/online-study/stream/${subjectFolder}/${filename}`;
        }
        return video.video_url;
    };

    const getYouTubeEmbedUrl = (url) => {
        if (!url) return null;
        const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
        const match = url.match(regExp);
        return match && match[2].length === 11
            ? `https://www.youtube.com/embed/${match[2]}`
            : null;
    };

    const isYouTubeUrl = (url) => {
        if (!url) return false;
        return url.includes('youtube.com') || url.includes('youtu.be');
    };

    // Group videos by subject
    const groupedVideos = videos.reduce((acc, video) => {
        const subjectName = video.subject_name || 'Uncategorized';
        if (!acc[subjectName]) {
            acc[subjectName] = [];
        }
        acc[subjectName].push(video);
        return acc;
    }, {});

    // Filter videos
    const filteredGroupedVideos = Object.entries(groupedVideos).reduce((acc, [subject, vids]) => {
        if (selectedSubject && subject !== selectedSubject) return acc;

        const filteredVids = vids.filter(v =>
            v.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            v.topic_name.toLowerCase().includes(searchTerm.toLowerCase())
        );

        if (filteredVids.length > 0) {
            acc[subject] = filteredVids;
        }
        return acc;
    }, {});

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading study materials...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8 pb-8">
            {/* Header */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-green-600 to-teal-600 p-8 text-white shadow-2xl">
                <div className="relative z-10">
                    <h1 className="text-4xl font-bold tracking-tight">🎬 Online Study</h1>
                    <p className="mt-3 text-green-100 text-lg max-w-2xl">
                        Watch educational videos organized by subject. Learn at your own pace!
                    </p>
                </div>
                <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -mr-48 -mt-48"></div>
                <div className="absolute bottom-0 right-20 w-64 h-64 bg-white/10 rounded-full -mb-32"></div>
            </div>

            {/* Filters */}
            <Card variant="elevated">
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1">
                        <input
                            type="text"
                            placeholder="Search videos by title or topic..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
                        />
                    </div>
                    <div className="md:w-64">
                        <select
                            value={selectedSubject}
                            onChange={(e) => setSelectedSubject(e.target.value)}
                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none bg-white"
                        >
                            <option value="">All Subjects</option>
                            {Object.keys(groupedVideos).map(subject => (
                                <option key={subject} value={subject}>{subject}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </Card>

            {/* Video Player Modal */}
            {playingVideo && (
                <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl max-w-4xl w-full overflow-hidden shadow-2xl">
                        <div className="p-4 border-b flex items-center justify-between bg-gray-50">
                            <div>
                                <h3 className="font-bold text-lg text-gray-900">{playingVideo.title}</h3>
                                <p className="text-sm text-gray-500">{playingVideo.topic_name} • {playingVideo.subject_name}</p>
                            </div>
                            <button
                                onClick={() => setPlayingVideo(null)}
                                className="p-2 hover:bg-gray-200 rounded-full transition-colors"
                            >
                                ✕
                            </button>
                        </div>
                        <div className="aspect-video bg-black">
                            {playingVideo.video_path ? (
                                <video
                                    src={getVideoSrc(playingVideo)}
                                    className="w-full h-full"
                                    controls
                                    autoPlay
                                >
                                    Your browser does not support the video tag.
                                </video>
                            ) : isYouTubeUrl(playingVideo.video_url) ? (
                                <iframe
                                    src={getYouTubeEmbedUrl(playingVideo.video_url)}
                                    className="w-full h-full"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowFullScreen
                                    title={playingVideo.title}
                                ></iframe>
                            ) : (
                                <video
                                    src={playingVideo.video_url}
                                    className="w-full h-full"
                                    controls
                                    autoPlay
                                >
                                    Your browser does not support the video tag.
                                </video>
                            )}
                        </div>
                        {playingVideo.description && (
                            <div className="p-4 bg-gray-50 border-t">
                                <p className="text-gray-700">{playingVideo.description}</p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Videos by Subject */}
            {Object.keys(filteredGroupedVideos).length === 0 ? (
                <Card variant="elevated">
                    <div className="text-center py-12">
                        <span className="text-6xl block mb-4">📹</span>
                        <h3 className="text-xl font-bold text-gray-700 mb-2">No Videos Available</h3>
                        <p className="text-gray-500">
                            {searchTerm || selectedSubject
                                ? 'No videos match your search criteria.'
                                : 'No study videos have been uploaded yet. Check back later!'}
                        </p>
                    </div>
                </Card>
            ) : (
                Object.entries(filteredGroupedVideos).map(([subject, vids]) => (
                    <Card key={subject} variant="elevated">
                        <div className="flex items-center gap-3 mb-6">
                            <span className="text-2xl">📚</span>
                            <h2 className="text-xl font-bold text-gray-900">{subject}</h2>
                            <Badge variant="info" size="sm">{vids.length} videos</Badge>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {vids.map(video => (
                                <div
                                    key={video.id}
                                    className="group border border-gray-200 rounded-xl overflow-hidden hover:border-green-300 hover:shadow-lg transition-all duration-300 cursor-pointer"
                                    onClick={() => setPlayingVideo(video)}
                                >
                                    {/* Video Thumbnail */}
                                    <div className="aspect-video bg-gradient-to-br from-green-100 to-teal-100 relative">
                                        <div className="absolute inset-0 flex items-center justify-center">
                                            <div className="w-16 h-16 bg-green-600 rounded-full flex items-center justify-center text-white shadow-xl group-hover:scale-110 transition-transform">
                                                <svg className="w-8 h-8 ml-1" fill="currentColor" viewBox="0 0 24 24">
                                                    <path d="M8 5v14l11-7z" />
                                                </svg>
                                            </div>
                                        </div>
                                        <div className="absolute bottom-2 left-2">
                                            <Badge variant="secondary" size="sm">{video.topic_name}</Badge>
                                        </div>
                                    </div>

                                    {/* Video Info */}
                                    <div className="p-4">
                                        <h3 className="font-semibold text-gray-900 mb-1 line-clamp-2">{video.title}</h3>
                                        {video.description && (
                                            <p className="text-sm text-gray-500 line-clamp-2 mb-3">{video.description}</p>
                                        )}
                                        <span className="text-xs text-gray-400">
                                            {new Date(video.created_at).toLocaleDateString()}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </Card>
                ))
            )}
        </div>
    );
};

export default StudentOnlineStudy;
