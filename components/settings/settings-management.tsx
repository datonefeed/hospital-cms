'use client'

import { useState } from 'react'
import { GeneralInfoTab } from '@/components/settings/general-info-tab'
import { ThemeTab } from '@/components/settings/theme-tab'
import { FooterTab } from '@/components/settings/footer-tab'
import { SEOAnalyticsTab } from '@/components/settings/seo-analytics-tab'
import { SocialMediaTab } from '@/components/settings/social-media-tab'
import { NotificationsPopupTab } from '@/components/settings/notifications-popup-tab'
import { Settings, Palette, MessageSquare, Search, Share2, Bell } from 'lucide-react'

const TABS = [
  { id: 'general', label: 'Thông tin chung', icon: Settings },
  { id: 'theme', label: 'Giao diện & Màu sắc', icon: Palette },
  { id: 'footer', label: 'Footer', icon: MessageSquare },
  { id: 'seo', label: 'SEO & Analytics', icon: Search },
  { id: 'social', label: 'Mạng xã hội', icon: Share2 },
  { id: 'notifications', label: 'Thông báo & Popup', icon: Bell },
]

interface SettingsManagementProps {
  settings: Record<string, string>
}

export function SettingsManagement({ settings }: SettingsManagementProps) {
  const [activeTab, setActiveTab] = useState('general')

  const renderTabContent = () => {
    switch (activeTab) {
      case 'general':
        return <GeneralInfoTab settings={settings} />
      case 'theme':
        return <ThemeTab settings={settings} />
      case 'footer':
        return <FooterTab settings={settings} />
      case 'seo':
        return <SEOAnalyticsTab settings={settings} />
      case 'social':
        return <SocialMediaTab settings={settings} />
      case 'notifications':
        return <NotificationsPopupTab settings={settings} />
      default:
        return <GeneralInfoTab settings={settings} />
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-foreground">Cài đặt website</h1>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        {/* Left Sidebar - Tabs */}
        <div className="md:col-span-1">
          <div className="space-y-2 sticky top-20">
            {TABS.map((tab) => {
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-left ${
                    activeTab === tab.id
                      ? 'bg-primary/10 text-primary border-l-4 border-primary'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Icon size={20} />
                  <span className="text-sm font-medium">{tab.label}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Right Content */}
        <div className="md:col-span-4">
          <div className="bg-white rounded-lg shadow p-8">
            {renderTabContent()}
          </div>
        </div>
      </div>
    </div>
  )
}
