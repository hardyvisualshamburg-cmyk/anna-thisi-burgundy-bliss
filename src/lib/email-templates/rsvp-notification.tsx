import React from 'react'
import { Body, Column, Container, Head, Heading, Hr, Html, Preview, Row, Section, Text } from '@react-email/components'
import { rsvpFields, rsvpSubject, type StoredRsvp } from '../rsvp-email'
import type { TemplateEntry } from './registry'

const example: StoredRsvp = {
  variant: 'kirche', name: 'Max Muster', attending: true, guests: 3, hotel_rooms: 2,
  note: 'Allergie: Nüsse', created_at: '2026-12-28T14:06:00Z',
}

const Email = ({ rsvp = example }: { rsvp?: StoredRsvp }) => {
  const accent = rsvp.variant === 'kirche' ? '#9b3f20' : '#46697a'
  return (
    <Html lang="de" dir="ltr">
      <Head />
      <Preview>{rsvpSubject(rsvp).replace('[Zusage] ', '')}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Text style={{ ...brand, color: accent }}>Anna-Lena & Matthias</Text>
          <Heading style={{ ...h1, color: accent }}>{rsvp.attending ? 'Neue Zusage' : 'Neue Absage'}</Heading>
          <Hr style={line} />
          <Section>
            {rsvpFields(rsvp).map((f) => (
              <Row key={f.label}>
                <Column style={label}>{f.label}: </Column>
                <Column style={value}>{f.value}</Column>
              </Row>
            ))}
          </Section>
          <Hr style={line} />
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: Email,
  subject: (data) => rsvpSubject((data['rsvp'] as StoredRsvp | undefined) ?? example),
  displayName: 'Zusage-Benachrichtigung',
  previewData: { rsvp: example },
  to: 'annalenaundmatthiashochzeit@gmail.com',
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Georgia, serif' }
const container = { padding: '28px 25px', maxWidth: '560px' }
const brand = { margin: '0', fontSize: '15px', fontStyle: 'italic' }
const h1 = { margin: '6px 0 18px', fontSize: '26px', fontWeight: 'normal' }
const line = { borderColor: '#e3dcd1', margin: '10px 0' }
const label = { width: '130px', padding: '9px 0', verticalAlign: 'top', fontSize: '15px', color: '#6b6257' }
const value = { padding: '9px 0', verticalAlign: 'top', fontSize: '16px', color: '#2b2723', whiteSpace: 'pre-wrap' as const }
