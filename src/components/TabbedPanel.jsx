import { useRef, useState } from 'react'

export default function TabbedPanel({ tabs, label }) {
  const [activeTab, setActiveTab] = useState(tabs[0]?.id)
  const tabRefs = useRef([])
  const selectedTab = tabs.find((tab) => tab.id === activeTab) ?? tabs[0]
  const selectTab = (index) => {
    setActiveTab(tabs[index].id)
    tabRefs.current[index]?.focus()
  }

  return (
    <div className="tabbed-panel">
      <div className="tabbed-panel__tabs" role="tablist" aria-label={label}>
        {tabs.map((tab, index) => (
          <button
            key={tab.id}
            ref={(element) => { tabRefs.current[index] = element }}
            id={`tab-${tab.id}`}
            type="button"
            role="tab"
            className="tabbed-panel__tab"
            aria-selected={activeTab === tab.id}
            aria-controls="experience-panel"
            tabIndex={activeTab === tab.id ? 0 : -1}
            onClick={() => setActiveTab(tab.id)}
            onKeyDown={(event) => {
              const currentIndex = tabs.findIndex((item) => item.id === tab.id)
              let nextIndex
              if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % tabs.length
              if (event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + tabs.length) % tabs.length
              if (event.key === 'Home') nextIndex = 0
              if (event.key === 'End') nextIndex = tabs.length - 1
              if (nextIndex !== undefined) {
                event.preventDefault()
                selectTab(nextIndex)
              }
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div id="experience-panel" className="tabbed-panel__content" role="tabpanel" aria-labelledby={`tab-${selectedTab.id}`}>
        {selectedTab.content}
      </div>
    </div>
  )
}