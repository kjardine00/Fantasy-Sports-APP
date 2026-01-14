import { PageContainer, PageHeader } from '@/app/components/Layout'
import React from 'react'

export const MatchPage = () => {
  return (
    <PageContainer>
      <PageHeader
        title="Match"
        breadcrumb={{
          label: "Match",
          href: "/league/[shortCode]/match/[matchId]",
        }}
      />
    </PageContainer>
  )
}
