"use client";
import { useRef, useEffect, useState } from 'react';

interface MoleculeViewerProps {
    moleculeData: {
        type: string;
        data: string;
        surface?: boolean;
    };
    style?: string;
    backgroundColor?: string;
}

const MoleculeViewer = ({ moleculeData, style = 'stick', backgroundColor = 'white' }: MoleculeViewerProps) => {
    const iframeRef = useRef<HTMLIFrameElement>(null);
    const [viewerReady, setViewerReady] = useState(false);
    const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

    useEffect(() => {
        const handleMessage = (event: MessageEvent) => {
            if (event.data?.type === 'VIEWER_READY') {
                setViewerReady(true);
                setStatus('ready');
            }
        };

        window.addEventListener('message', handleMessage);
        return () => window.removeEventListener('message', handleMessage);
    }, []);

    useEffect(() => {
        if (viewerReady && iframeRef.current && moleculeData?.data) {
            iframeRef.current.contentWindow?.postMessage({
                type: 'LOAD_MOLECULE',
                data: moleculeData.data,
                format: moleculeData.type || 'sdf',
                style: style
            }, '*');
        }
    }, [viewerReady, moleculeData, style]);

    if (!moleculeData?.data) {
        return (
            <div className="w-full h-full flex items-center justify-center text-gray-400">
                <span className="text-sm">Không có dữ liệu cấu trúc 3D</span>
            </div>
        );
    }

    return (
        <div className="w-full h-full relative" style={{ minHeight: '300px' }}>
            {status === 'loading' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-50/80 z-10 pointer-events-none">
                    <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-500 rounded-full animate-spin mb-3"></div>
                    <span className="text-sm text-gray-500">Đang tải trình xem 3D...</span>
                </div>
            )}
            <iframe
                ref={iframeRef}
                src="/molecule-viewer.html"
                className="w-full h-full border-0"
                style={{ minHeight: '300px' }}
                title="3D Molecule Viewer"
                loading="lazy"
            />
        </div>
    );
};

export default MoleculeViewer;
