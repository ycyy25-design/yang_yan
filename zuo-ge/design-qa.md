# Design QA

## Source of truth

- Selected direction: warm editorial AI customer-service mini-program
- Reference image: `design-reference-warm-editorial.png`
- Reference dimensions: 852 × 1846 px
- Implementation evidence: `design-qa-implementation.png`
- Implementation dimensions: 410 × 725 px
- Comparison image: `design-qa-comparison.png`
- Test viewport: 410 × 725 px
- Density normalization: both images were scaled to 900 px high and placed in one side-by-side comparison without stretching.

## Compared state

The implementation was compared in the after-school service chat state after the user asked “周四有哪些课程可以报名？”. The visible state includes the customer-service header, welcome message, quick services, user question, assistant answer, course result, and fixed text/voice composer.

## Visual findings

- Hierarchy, spacing, warm paper background, terracotta actions, sage statuses, human service avatar, rounded chat bubbles, result container, course thumbnail, and fixed composer match the selected direction.
- The implementation intentionally shows one Thursday course because the current test data contains one eligible result; the reference concept contains two sample courses.
- Text remains readable at the target mobile viewport, with no visible leaf text below 10 px.
- No horizontal overflow was detected.
- Course, paid-order, refund, institution-contact, and study-trip detail sheets use the same visual system and compact grouped information layout.

## Interaction checks

- Mandatory business selection modal
- Switch between after-school service and study-trip service
- Context-aware Thursday course query
- Open course detail
- Query and open paid order detail
- Query and open institution contact detail
- Human-style refund clarification and completed-refund detail
- Text/voice composer toggle
- Study-trip registration query and detail
- No console errors or warnings in the tested runtime

## Comparison history

1. First pass exposed one P2 issue: the completed-refund sheet still rendered the previously rejected “查看退款凭证” action.
2. The action was removed from all refund-certificate records, then the flow and visual comparison were repeated.
3. No remaining P0, P1, or P2 visual or interaction issues were found.

## Final result

passed
