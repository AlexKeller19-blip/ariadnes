"use client"

import * as React from "react"
import { Send, Image as ImageIcon } from "lucide-react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

interface Message {
    id: string
    role: "user" | "assistant"
    content: string
}

export function ChatInterface() {
    const [messages, setMessages] = React.useState<Message[]>([
        {
            id: "1",
            role: "assistant",
            content: "Hallo! Ich bin dein Code-Assistent. Wie kann ich dir heute helfen?"
        }
    ])
    const [input, setInput] = React.useState("")

    const handleSend = async () => {
        if (!input.trim()) return

        const newMessage: Message = {
            id: Date.now().toString(),
            role: "user",
            content: input
        }

        const updatedMessages = [...messages, newMessage]
        setMessages(updatedMessages)
        setInput("")

        try {
            // Prepare messages for API (remove ID, keep role and content)
            const apiMessages = updatedMessages.map(({ role, content }) => ({
                role,
                content
            }))

            const response = await fetch("/api/chat", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ messages: apiMessages }),
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || "Failed to get response")
            }

            setMessages(prev => [...prev, {
                id: (Date.now() + 1).toString(),
                role: "assistant",
                content: data.response
            }])
        } catch (error: any) {
            console.error("Error sending message:", error)
            setMessages(prev => [...prev, {
                id: (Date.now() + 1).toString(),
                role: "assistant",
                content: `Error: ${error.message || "Unknown error"}`
            }])
        }
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault()
            handleSend()
        }
    }

    return (
        <div className="flex flex-col h-screen w-full bg-[#1e1e1e] text-[#d4d4d4] font-sans overflow-hidden">
            {/* Header */}
            <header className="h-[93.6px] shrink-0 border-b border-[#3e3e42] bg-[#252526] flex items-center px-6">
                <div className="flex gap-3 items-center">
                    <div className="size-8 bg-[#f24e1e] rounded flex items-center justify-center">
                        {/* Placeholder for the custom icon from Figma, using a Lucide icon as fallback or approximating the shape */}
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white">
                            <path d="M10 20H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v5" />
                            <path d="M10 20v-6h4v6" />
                        </svg>
                    </div>
                    <div className="flex flex-col justify-center h-full">
                        <h1 className="text-[32px] font-semibold leading-tight text-[#d4d4d4]">Ariadnes</h1>
                        <p className="text-[14px] text-[#858585] leading-tight">Powered by Claude Code API</p>
                    </div>
                </div>
            </header>

            {/* Chat Area */}
            <ScrollArea className="flex-1 p-4 min-h-0">
                <div className="flex flex-col gap-4 max-w-3xl mx-auto py-4">
                    {messages.map((message) => (
                        <div
                            key={message.id}
                            className={`flex gap-3 max-w-[80%] ${message.role === "user" ? "self-end flex-row-reverse" : "self-start"
                                }`}
                        >
                            <Avatar className="size-8 mt-1">
                                <AvatarFallback className={message.role === "user" ? "bg-blue-600" : "bg-[#f24e1e] text-white"}>
                                    {message.role === "user" ? "U" : "C"}
                                </AvatarFallback>
                            </Avatar>
                            <div
                                className={`rounded-lg p-3 text-sm ${message.role === "user"
                                    ? "bg-[#2b2d31] text-[#dbdee1]"
                                    : "bg-[#2b2d31] text-[#dbdee1]" // Using similiar dark bubbles for prototype or specific color if needed
                                    }`}
                                style={{ backgroundColor: message.role === 'user' ? '#0078d4' : '#3e3e42', color: 'white' }}
                            >
                                {/* Figma didn't show bubble colors explicitly in the brief snippet/screenshot for chat content (empty state shown), 
                      so mimicking standard messenger or VSCode style. 
                      Actually, Figma had an "Empty State". 
                      I will use VSCode-like colors: #3e3e42 for assistant, blue for user? 
                      Let's stick to a safe neutral for now or the colors I put in style prop.
                  */}

                                <ReactMarkdown
                                    remarkPlugins={[remarkGfm]}
                                    components={{
                                        ul: ({ node, ...props }) => <ul className="list-disc pl-4 mb-2" {...props} />,
                                        ol: ({ node, ...props }) => <ol className="list-decimal pl-4 mb-2" {...props} />,
                                        li: ({ node, ...props }) => <li className="mb-1" {...props} />,
                                        a: ({ node, ...props }) => <a className="text-blue-300 hover:underline" target="_blank" rel="noopener noreferrer" {...props} />,
                                        code: ({ node, className, children, ...props }: any) => {
                                            const match = /language-(\w+)/.exec(className || "")
                                            const isInline = !match && !String(children).includes("\n")
                                            return isInline ? (
                                                <code className="bg-black/30 rounded px-1 py-0.5 text-sm font-mono" {...props}>
                                                    {children}
                                                </code>
                                            ) : (
                                                <code className="block bg-black/30 rounded p-2 overflow-x-auto my-2 text-sm font-mono whitespace-pre" {...props}>
                                                    {children}
                                                </code>
                                            )
                                        },
                                        p: ({ node, ...props }) => <p className="mb-2 last:mb-0" {...props} />,
                                    }}
                                >
                                    {message.content}
                                </ReactMarkdown>
                            </div>
                        </div>
                    ))}
                </div>
            </ScrollArea>

            {/* Input Area */}
            <div className="p-4 bg-[#1e1e1e]">
                <div className="max-w-3xl mx-auto relative rounded-lg bg-[#2b2b2b] border border-[#3e3e42] focus-within:ring-1 focus-within:ring-[#0078d4]">
                    <Textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Stelle eine Frage oder beschreibe dein Code-Problem..."
                        className="min-h-[60px] max-h-[200px] w-full bg-transparent border-0 focus-visible:ring-0 resize-none text-[#d4d4d4] placeholder:text-[#858585] py-3 pl-4 pr-12"
                    />
                    <Button
                        onClick={handleSend}
                        size="icon"
                        className="absolute right-2 bottom-2 size-8 bg-[#f24e1e] hover:bg-[#d13a10] text-white rounded-[4px]"
                    >
                        <Send className="size-4" />
                    </Button>
                </div>
                <p className="text-center text-[#858585] text-xs mt-2">
                    Drücke Enter zum Senden, Shift + Enter für neue Zeile
                </p>
            </div>
        </div>
    )
}
