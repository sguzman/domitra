model ThermalMass "Synthetic lumped thermal system"
  parameter Real C(unit="J/K", min=1) = 5000 "Thermal capacitance";
  parameter Real G(unit="W/K", min=0.001) = 5 "Thermal conductance";
  parameter Real P(unit="W", min=0) = 100 "Heat input";
  parameter Real Ta(unit="degC") = 25 "Ambient temperature";
  parameter Real T0(unit="degC") = 40 "Initial temperature";
  Real T(unit="degC", start=T0, fixed=true) "Object temperature";
equation
  C*der(T) = P - G*(T-Ta);
  annotation(experiment(StartTime=0, StopTime=3600, Interval=60, Tolerance=1e-8));
end ThermalMass;
