
import React from 'react';

interface AnnotatedContentProps {
  content: string;
  onPlayAtTimestamp?: (ts: string) => void;
}

const AnnotatedContent: React.FC<AnnotatedContentProps> = ({ content, onPlayAtTimestamp }) => {
  const renderAnnotatedContent = (text: string) => {
    // 1. Split content by timestamps [m:ss]
    // The capturing group means the timestamps will be included in the split array.
    const segments = text.split(/(\[\d+:\d{2}\])/);
    
    let processedHtml = '';
    
    // Process Segment 0 (any text before the first timestamp)
    if (segments[0].trim()) {
      let segmentText = segments[0].trim();
      segmentText = applyMarkdown(segmentText);
      processedHtml += `<div class="mb-4 text-stone-700">${segmentText}</div>`;
    }

    // Process pairs of [timestamp, following text]
    for (let i = 1; i < segments.length; i += 2) {
      const tsMarkup = segments[i];
      const ts = tsMarkup.slice(1, -1); // Remove brackets
      let textPart = segments[i + 1] || '';

      // Clean the text part: remove leading colons, dashes, etc. and strip whitespace
      textPart = textPart.replace(/^[ \t]*[:\-—.]+\s*/, '').trim();
      
      // Apply markdown formatting ONLY after we've cleaned the punctuation
      const renderedText = applyMarkdown(textPart);

      // Wrap this segment in a flex container that starts on a new line
      processedHtml += `
        <div class="mt-6 first:mt-0 flex gap-3 items-start group">
          <span 
            data-timestamp="${ts}" 
            class="inline-flex items-center gap-1 px-2 py-1 rounded bg-blue-100 text-blue-600 font-mono text-[11px] font-bold cursor-pointer hover:bg-blue-200 transition-colors shadow-sm ring-1 ring-blue-200/50 shrink-0 mt-0.5"
          >
            <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 5v14l11-7z"/>
            </svg>
            ${ts}
          </span>
          <div class="text-stone-700 leading-relaxed pt-0.5">
            ${renderedText}
          </div>
        </div>
      `;
    }

    return (
      <div className="bg-white border border-stone-100 rounded-xl p-6 shadow-inner transition-all">
        <div 
          className="segment-container space-y-2"
          onClick={(e) => {
            const target = e.target as HTMLElement;
            const tsElement = target.closest('[data-timestamp]');
            if (tsElement && onPlayAtTimestamp) {
              const ts = tsElement.getAttribute('data-timestamp');
              if (ts) onPlayAtTimestamp(ts);
            }
          }}
          dangerouslySetInnerHTML={{ __html: processedHtml }} 
        />
      </div>
    );
  };

  const applyMarkdown = (text: string) => {
    return text
      .replace(/^### (.*$)/gim, '<h4 class="text-sm font-bold text-stone-900 mb-2 mt-4">$1</h4>')
      .replace(/^## (.*$)/gim, '<h3 class="text-base font-bold text-stone-900 mb-3 mt-6">$1</h3>')
      .replace(/^# (.*$)/gim, '<h2 class="text-lg font-bold text-stone-900 mb-4 mt-8">$1</h2>')
      .replace(/\*\*(.*?)\*\*/g, '<strong class="text-stone-900 font-bold">$1</strong>')
      .replace(/> \*(.*?)\*/g, '<blockquote class="border-l-4 border-blue-100 bg-blue-50/50 p-3 rounded-r-lg my-4 text-blue-700 italic">$1</blockquote>')
      .replace(/^- (.*)/gm, '<li class="ml-4 list-disc text-stone-700 mb-2">$1</li>')
      .replace(/\n\n/g, '<div class="h-2"></div>') // Handle double breaks
      .replace(/\n/g, '<br />'); // Simple line breaks
  };

  return renderAnnotatedContent(content);
};

export default AnnotatedContent;
