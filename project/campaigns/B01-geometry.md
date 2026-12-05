# B01-D — Physical geometry

Initial geometry schema in docs/data/desktop-geometry.json. SI metres; x rear to front, y bottom to top, z motherboard to side panel. Component boxes and orientations explicitly assumed, not measured dimensions. Case dimensions 400 × 420 × 200 mm are a generic illustrative enclosure, not the owner's case. Component bounding boxes are visual abstractions; overlap is not a collision or installation check. Thermal zones upper/lower and directed intake/exhaust topology are preliminary. CPU cooler shares CPU thermal mapping initially; future thermal network can subdivide. Fan directions are conceptual and not a prediction of flow.

Tests check finite dimensions, bounds, IDs, provenance and directed airflow topology. No private images or actual layout disclosed. Next implement rotatable lightweight browser geometry visualization using native web APIs, then prepare batched questions for actual enclosure, cooler, GPU variant, PSU, fan positions and dimensions. No CFD or meshes. Geometry is separate from solver equations; no claims of detailed airflow or spatial temperature fields.

Implemented dependency-free SVG orthographic 3D projection, depth-sorted box faces, orbit drag, rotation/zoom sliders, component inspection and case wireframe. Corrected motherboard zone from invalid rear label to upper. Tests for rotation, projection, scene coverage and finite depths. Pending CI/browser inspection; no actual dimensions or thermal overlay yet.

Geometry and projection unit tests passed 47568777707; Pages 47568777936 and hosted compiler UI 47568877858 passed. Actual browser interaction/visual QA not independently tested. B01-F may proceed with assumed upper/lower topology.
