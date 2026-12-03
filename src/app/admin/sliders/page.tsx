import { RoutePlaceholder } from '@/views/components/RoutePlaceholder';

export default function AdminSlidersPage() {
  return (
    <RoutePlaceholder
      title="Admin · Slider"
      route="/admin/sliders"
      flowchart="Admin Dashboard (Flowchart 2)"
      description="Manage promotional hero banners for the Shop page."
      sections={[
        'View Slider (SliderController.listSliders)',
        'Create Slider (SliderController.createSlider)',
        'Edit Slider (SliderController.updateSlider)',
        'Delete Slider (SliderController.deleteSlider)',
      ]}
    />
  );
}
