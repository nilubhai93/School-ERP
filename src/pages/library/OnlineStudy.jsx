import React, { useState, useEffect } from 'react';
import Card from '../../components/ui/Card';
import { API_URL } from '../../productionLink/productionLink';
import Badge from '../../components/ui/Badge';

const API_BASE = API_URL;

const OnlineStudy = () => {
    const [videos, setVideos] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showUploadModal, setShowUploadModal] = useState(false);
    const [selectedSubject, setSelectedSubject] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [playingVideo, setPlayingVideo] = useState(null);

    // Upload form state
    const [uploadForm, setUploadForm] = useState({
        subject_id: '',
        topic_name: '',
        title: '',
        description: '',
        video_url: '',
        video_file: null
    });
    const [uploading, setUploading] = useState(false);
    const [uploadType, setUploadType] = useState('file'); // 'file' or 'url'
    const [uploadProgress, setUploadProgress] = useState(0);

    useEffect(() => {
        fetchVideos();
        fetchSubjects();
    }, []);

    const fetchVideos = async () => {
        try {
            const response = await fetch(`${API_BASE}/api/library/online-study/videos`);
            if (response.ok) {
                const data = await response.json();
                setVideos(data);
            }
        } catch (error) {
            console.error('Error fetching videos:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchSubjects = async () => {
        try {
            const response = await fetch(`${API_BASE}/api/library/subjects`);
            if (response.ok) {
                const data = await response.json();
                // Handle both direct array and {subjects: [...]} format
                setSubjects(Array.isArray(data) ? data : (data.subjects || []));
            }
        } catch (error) {
            console.error('Error fetching subjects:', error);
        }
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        setUploading(true);
        setUploadProgress(0);

        try {
            const formData = new FormData();
            formData.append('subject_id', uploadForm.subject_id);
            formData.append('topic_name', uploadForm.topic_name);
            formData.append('title', uploadForm.title);
            formData.append('description', uploadForm.description || '');

            if (uploadType === 'file' && uploadForm.video_file) {
                formData.append('video', uploadForm.video_file);
            } else if (uploadType === 'url' && uploadForm.video_url) {
                formData.append('video_url', uploadForm.video_url);
            }

            const xhr = new XMLHttpRequest();

            xhr.upload.addEventListener('progress', (event) => {
                if (event.lengthComputable) {
                    const percentComplete = Math.round((event.loaded / event.total) * 100);
                    setUploadProgress(percentComplete);
                }
            });

            xhr.onreadystatechange = function () {
                if (xhr.readyState === 4) {
                    if (xhr.status === 201) {
                        setShowUploadModal(false);
                        setUploadForm({
                            subject_id: '',
                            topic_name: '',
                            title: '',
                            description: '',
                            video_url: '',
                            video_file: null
                        });
                        setUploadProgress(0);
                        fetchVideos();
                    } else {
                        alert('Failed to upload video');
                    }
                    setUploading(false);
                }
            };

            xhr.open('POST', `${API_BASE}/api/library/online-study/videos`);
            xhr.send(formData);
        } catch (error) {
            console.error('Error uploading video:', error);
            alert('Error uploading video');
            setUploading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this video?')) return;

        try {
            const response = await fetch(`${API_BASE}/api/library/online-study/videos/${id}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                fetchVideos();
            } else {
                alert('Failed to delete video');
            }
        } catch (error) {
            console.error('Error deleting video:', error);
        }
    };

    const getVideoSrc = (video) => {
        if (video.video_path) {
            // Local file - use streaming endpoint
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
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 p-8 text-white shadow-2xl">
                <div className="relative z-10">
                    <h1 className="text-4xl font-bold tracking-tight">🎬 Online Study</h1>
                    <p className="mt-3 text-indigo-100 text-lg max-w-2xl">
                        Access study videos organized by subject and topic. Learn at your own pace!
                    </p>
                    <div className="mt-6 flex gap-4">
                        <button
                            onClick={() => setShowUploadModal(true)}
                            className="px-6 py-2.5 bg-white text-indigo-600 rounded-lg font-semibold hover:bg-opacity-90 transition-all shadow-lg"
                        >
                            ➕ Upload Video
                        </button>
                    </div>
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
                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                        />
                    </div>
                    <div className="md:w-64">
                        <select
                            value={selectedSubject}
                            onChange={(e) => setSelectedSubject(e.target.value)}
                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none bg-white"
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
                        <h3 className="text-xl font-bold text-gray-700 mb-2">No Videos Found</h3>
                        <p className="text-gray-500 mb-6">
                            {searchTerm || selectedSubject
                                ? 'No videos match your search criteria.'
                                : 'Start by uploading your first study video!'}
                        </p>
                        <button
                            onClick={() => setShowUploadModal(true)}
                            className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition-colors"
                        >
                            Upload Video
                        </button>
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
                                    className="group border border-gray-200 rounded-xl overflow-hidden hover:border-indigo-300 hover:shadow-lg transition-all duration-300"
                                >
                                    {/* Video Thumbnail */}
                                    <div
                                        className="aspect-video bg-gradient-to-br from-indigo-100 to-purple-100 relative cursor-pointer"
                                        onClick={() => setPlayingVideo(video)}
                                    >
                                        <div className="absolute inset-0 flex items-center justify-center">
                                            <div className="w-16 h-16 bg-indigo-600 rounded-full flex items-center justify-center text-white shadow-xl group-hover:scale-110 transition-transform">
                                                <svg className="w-8 h-8 ml-1" fill="currentColor" viewBox="0 0 24 24">
                                                    <path d="M8 5v14l11-7z" />
                                                </svg>
                                            </div>
                                        </div>
                                        <div className="absolute bottom-2 left-2">
                                            <Badge variant="secondary" size="sm">{video.topic_name}</Badge>
                                        </div>
                                        {video.video_path && (
                                            <div className="absolute top-2 right-2">
                                                <Badge variant="success" size="sm">📁 Local</Badge>
                                            </div>
                                        )}
                                    </div>

                                    {/* Video Info */}
                                    <div className="p-4">
                                        <h3 className="font-semibold text-gray-900 mb-1 line-clamp-2">{video.title}</h3>
                                        {video.description && (
                                            <p className="text-sm text-gray-500 line-clamp-2 mb-3">{video.description}</p>
                                        )}
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs text-gray-400">
                                                {new Date(video.created_at).toLocaleDateString()}
                                            </span>
                                            <button
                                                onClick={() => handleDelete(video.id)}
                                                className="text-red-500 hover:text-red-700 text-sm font-medium"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </Card>
                ))
            )}

            {/* Upload Modal */}
            {showUploadModal && (
                <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl max-h-[90vh] overflow-y-auto">
                        <div className="p-6 border-b bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
                            <h2 className="text-2xl font-bold">Upload Study Video</h2>
                            <p className="text-indigo-100 mt-1">Add a new video to the study library</p>
                        </div>

                        <form onSubmit={handleUpload} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Subject *</label>
                                <select
                                    required
                                    value={uploadForm.subject_id}
                                    onChange={(e) => setUploadForm({ ...uploadForm, subject_id: e.target.value })}
                                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none bg-white"
                                >
                                    <option value="">Select Subject</option>
                                    {subjects.map(sub => (
                                        <option key={sub.id} value={sub.id}>{sub.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Topic Name *</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="e.g., Chapter 1: Introduction"
                                    value={uploadForm.topic_name}
                                    onChange={(e) => setUploadForm({ ...uploadForm, topic_name: e.target.value })}
                                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Video Title *</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="Enter video title"
                                    value={uploadForm.title}
                                    onChange={(e) => setUploadForm({ ...uploadForm, title: e.target.value })}
                                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                                />
                            </div>

                            {/* Upload Type Toggle */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Video Source *</label>
                                <div className="flex gap-2 mb-3">
                                    <button
                                        type="button"
                                        onClick={() => setUploadType('file')}
                                        className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${uploadType === 'file'
                                            ? 'bg-indigo-600 text-white'
                                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                            }`}
                                    >
                                        📁 Upload File
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setUploadType('url')}
                                        className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${uploadType === 'url'
                                            ? 'bg-indigo-600 text-white'
                                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                            }`}
                                    >
                                        🔗 YouTube URL
                                    </button>
                                </div>

                                {uploadType === 'file' ? (
                                    <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-indigo-400 transition-colors">
                                        <input
                                            type="file"
                                            accept="video/*"
                                            onChange={(e) => setUploadForm({ ...uploadForm, video_file: e.target.files[0] })}
                                            className="hidden"
                                            id="video-file-input"
                                        />
                                        <label htmlFor="video-file-input" className="cursor-pointer">
                                            {uploadForm.video_file ? (
                                                <div>
                                                    <span className="text-4xl block mb-2">🎥</span>
                                                    <p className="text-indigo-600 font-medium">{uploadForm.video_file.name}</p>
                                                    <p className="text-sm text-gray-500 mt-1">
                                                        {(uploadForm.video_file.size / (1024 * 1024)).toFixed(2)} MB
                                                    </p>
                                                </div>
                                            ) : (
                                                <div>
                                                    <span className="text-4xl block mb-2">📤</span>
                                                    <p className="text-gray-600">Click to select video file</p>
                                                    <p className="text-xs text-gray-400 mt-1">MP4, WebM, AVI up to 500MB</p>
                                                </div>
                                            )}
                                        </label>
                                    </div>
                                ) : (
                                    <div>
                                        <input
                                            type="url"
                                            placeholder="YouTube video URL"
                                            value={uploadForm.video_url}
                                            onChange={(e) => setUploadForm({ ...uploadForm, video_url: e.target.value })}
                                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                                        />
                                        <p className="text-xs text-gray-500 mt-1">Paste YouTube video link</p>
                                    </div>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Description (Optional)</label>
                                <textarea
                                    rows={3}
                                    placeholder="Brief description of the video content"
                                    value={uploadForm.description}
                                    onChange={(e) => setUploadForm({ ...uploadForm, description: e.target.value })}
                                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none resize-none"
                                />
                            </div>

                            {/* Upload Progress */}
                            {uploading && uploadProgress > 0 && (
                                <div>
                                    <div className="flex justify-between text-sm text-gray-600 mb-1">
                                        <span>Uploading...</span>
                                        <span>{uploadProgress}%</span>
                                    </div>
                                    <div className="w-full bg-gray-200 rounded-full h-2">
                                        <div
                                            className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
                                            style={{ width: `${uploadProgress}%` }}
                                        ></div>
                                    </div>
                                </div>
                            )}

                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowUploadModal(false);
                                        setUploadProgress(0);
                                    }}
                                    disabled={uploading}
                                    className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-colors disabled:opacity-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={uploading || (uploadType === 'file' && !uploadForm.video_file) || (uploadType === 'url' && !uploadForm.video_url)}
                                    className="flex-1 px-4 py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition-colors disabled:opacity-50"
                                >
                                    {uploading ? 'Uploading...' : 'Upload Video'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default OnlineStudy;
