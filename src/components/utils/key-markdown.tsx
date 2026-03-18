"use client"

import React from "react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"

interface KeyMarkdownProps {
  content: string
  className?: string
}

const KeyMarkdown: React.FC<KeyMarkdownProps> = ({
  content,
  className = "",
}) => {

  return (
    <div className={`meal-plan-markdown ${className}`}>

      <ReactMarkdown remarkPlugins={[remarkGfm]}>
        {content}
      </ReactMarkdown>

      <style jsx global>{`

        .meal-plan-markdown {
          color: white;
          line-height: 1.6;
          font-size: 0.95rem;
        }

        .meal-plan-markdown ul,
        .meal-plan-markdown ol {
          list-style-position: inside;
          margin: 0.75rem 0;
          padding-left: 1.25rem;
        }

        .meal-plan-markdown li {
          margin: 0.35rem 0;
        }

        .meal-plan-markdown table {
          width: 100%;
          border-collapse: collapse;
          margin: 1.5rem 0;
        }

        .meal-plan-markdown thead {
          background-color: #374151;
        }

        .meal-plan-markdown th {
          padding: 0.75rem 1rem;
          text-align: left;
          color: #93c5fd;
          border-bottom: 2px solid #4b5563;
        }

        .meal-plan-markdown td {
          padding: 0.75rem 1rem;
          border-bottom: 1px solid #4b5563;
        }

        .meal-plan-markdown h3 {
          font-size: 1.4rem;
          font-weight: 700;
          margin-top: 2rem;
          margin-bottom: 1rem;
          color: #60a5fa;
        }

        .meal-plan-markdown h4 {
          font-size: 1.2rem;
          font-weight: 600;
          margin-top: 1.5rem;
          margin-bottom: 0.75rem;
          color: #93c5fd;
        }

        .meal-plan-markdown p {
          margin: 0.9rem 0;
        }

        .meal-plan-markdown pre {
          background: #111827;
          padding: 1rem;
          border-radius: 6px;
          overflow-x: auto;
          margin: 1.25rem 0;
        }

        .meal-plan-markdown code {
          font-family: monospace;
          font-size: 0.85rem;
          background: rgba(17, 24, 39, 0.6);
          padding: 2px 6px;
          border-radius: 4px;
        }

        .meal-plan-markdown blockquote {
          border-left: 4px solid #3b82f6;
          padding-left: 1rem;
          margin: 1.25rem 0;
          color: #d1d5db;
          font-style: italic;
        }

        .meal-plan-markdown strong {
          font-weight: 700;
          color: #f9fafb;
        }

      `}</style>

    </div>
  )
}

export default KeyMarkdown