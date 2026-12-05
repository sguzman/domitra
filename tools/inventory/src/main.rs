use std::{fs, path::{Path,PathBuf},process::Command};

fn number(path: impl AsRef<Path>) -> Option<u64> {
    fs::read_to_string(path).ok()?.trim().parse().ok()
}
fn entries(path: impl AsRef<Path>) -> Vec<PathBuf> {
    let mut v: Vec<_> = fs::read_dir(path).into_iter().flatten().filter_map(Result::ok).map(|e|e.path()).collect();
    v.sort(); v
}
fn field(text:&str,key:&str)->Option<u64>{
    text.lines().find_map(|line| {
        let (k,v)=line.split_once(':')?;
        if k.trim()!=key{return None}
        v.split_whitespace().next()?.parse().ok()
    })
}
fn nullable(v:Option<u64>)->String{v.map(|x|x.to_string()).unwrap_or_else(||"null".into())}
fn json_string(s:&str)->String {
    let mut out=String::from("\"");
    for c in s.chars(){match c {
        '"' => out.push_str("\\\""), '\\' => out.push_str("\\\\"),
        c if c.is_control()=>out.push_str(&format!("\\u{:04x}",c as u32)),
        c=>out.push(c)
    }}
    out.push('"');out
}
fn numeric_row(row:&str)->Option<Vec<Option<u64>>>{
    let cells:Vec<_>=row.split(',').map(str::trim).collect();
    if cells.len()!=7{return None}
    let values:Vec<_>=cells.iter().map(|s| s.parse::<f64>().ok().filter(|v|v.is_finite()&&*v>=0.0&&*v<=1e9).map(|v|(v*1000.0).round() as u64)).collect();
    if values.iter().all(Option::is_none){None}else{Some(values)}
}
fn gpu_rows()->Vec<Vec<Option<u64>>>{
    let output=Command::new("nvidia-smi").args(["--query-gpu=memory.total,clocks.current.graphics,clocks.current.memory,power.limit,power.draw,temperature.gpu,utilization.gpu","--format=csv,noheader,nounits"]).output();
    match output {Ok(o) if o.status.success()=>String::from_utf8_lossy(&o.stdout).lines().filter_map(numeric_row).collect(), _=>vec![]}
}
fn collect(root:&Path,gpus:Vec<Vec<Option<u64>>>)->String{
    let proc=root.join("proc");let sys=root.join("sys");
    let info=fs::read_to_string(proc.join("cpuinfo")).unwrap_or_default();
    let logical=if info.is_empty(){None}else{Some(info.lines().filter(|l|l.split_once(':').is_some_and(|(k,_)|k.trim()=="processor")).count() as u64)};
    let mem=fs::read_to_string(proc.join("meminfo")).unwrap_or_default();
    let policies=entries(sys.join("devices/system/cpu/cpufreq")).into_iter().filter(|p|p.file_name().is_some_and(|n|n.to_string_lossy().starts_with("policy"))).map(|p|format!("{{\"current_khz\":{},\"max_khz\":{}}}",nullable(number(p.join("scaling_cur_freq"))),nullable(number(p.join("cpuinfo_max_freq"))))).collect::<Vec<_>>();
    let drives=entries(sys.join("block")).into_iter().filter(|p|p.file_name().is_some_and(|n|n.to_string_lossy().starts_with("nvme"))).map(|p|format!("{{\"capacity_bytes\":{}}}",nullable(number(p.join("size")).and_then(|n|n.checked_mul(512))))).collect::<Vec<_>>();
    let mut sensors=Vec::new();
    for p in entries(sys.join("class/hwmon")){
        let driver=fs::read_to_string(p.join("name")).unwrap_or_default();
        // Emit only known generic driver labels; never arbitrary device strings.
        let driver=match driver.trim(){"k10temp"=>"k10temp","amdgpu"=>"amdgpu","nvme"=>"nvme","nct6775"=>"nct6775","nct6798"=>"nct6798","asus"=>"asus",_=>"other"};
        for f in entries(&p){
            let name=f.file_name().unwrap_or_default().to_string_lossy();
            let valid=["temp","fan","power"].iter().any(|prefix|name.strip_prefix(prefix).and_then(|s|s.strip_suffix("_input")).is_some_and(|s|!s.is_empty()&&s.bytes().all(|b|b.is_ascii_digit())));
            if valid {sensors.push(format!("{{\"driver\":{},\"channel\":{},\"available\":{}}}",json_string(driver),json_string(&name),number(&f).is_some()));}
        }
    }
    let gpu=gpus.iter().map(|r|format!("{{\"vram_mib_x1000\":{},\"graphics_mhz_x1000\":{},\"memory_mhz_x1000\":{},\"power_limit_mw\":{},\"power_draw_mw\":{},\"temperature_millic\":{},\"utilization_millipercent\":{}}}",nullable(r[0]),nullable(r[1]),nullable(r[2]),nullable(r[3]),nullable(r[4]),nullable(r[5]),nullable(r[6]))).collect::<Vec<_>>();
    format!("{{\n  \"schema\":\"domitra.inventory.v1\",\n  \"logical_cpus\":{},\n  \"usable_memory_kib\":{},\n  \"cpu_frequency_policies\":[{}],\n  \"nvme_namespaces\":[{}],\n  \"sensor_channels\":[{}],\n  \"nvidia_gpus\":[{}]\n}}",nullable(logical),nullable(field(&mem,"MemTotal")),policies.join(","),drives.join(","),sensors.join(","),gpu.join(","))
}
fn main(){
    if std::env::args().len()!=1 {eprintln!("Usage: domitra-inventory (read-only, local JSON to stdout)");std::process::exit(2);}
    println!("{}",collect(Path::new("/"),gpu_rows()));
}
#[cfg(test)]
mod tests{
 use super::*;
 #[test]fn missing_is_unknown(){let s=collect(Path::new("/nonexistent-domitra-test-root"),vec![]);assert!(s.contains("\"logical_cpus\":null"));assert!(s.contains("\"usable_memory_kib\":null"));assert!(s.contains("\"nvidia_gpus\":[]"));}
 #[test]fn gpu_numeric_only(){assert_eq!(numeric_row("24576, 300, 405, 55.50, 20.1, 40, 0").unwrap()[3],Some(55500));assert!(numeric_row("GPU-uuid, serial").is_none());assert_eq!(numeric_row("N/A, 300, 405, N/A, 20, 40, 0").unwrap()[0],None);}
 #[test]fn exact_fields(){assert_eq!(field("MemTotal: 123 kB\nMemFree: 42 kB","MemTotal"),Some(123));assert_eq!(field("MemTotalExtra: 123 kB","MemTotal"),None);}
 #[test]fn escaping(){assert_eq!(json_string("a\"b"),"\"a\\\"b\"");}
 #[test]fn fixture_privacy(){
  let root=std::env::temp_dir().join(format!("domitra-fixture-{}",std::process::id()));
  fs::create_dir_all(root.join("proc")).unwrap();
  fs::write(root.join("proc/cpuinfo"),"processor : 0\nprocessor : 1\nSerial : PRIVATE_SENTINEL\n").unwrap();
  fs::write(root.join("proc/meminfo"),"MemTotal: 12345 kB\n").unwrap();
  let p=root.join("sys/class/hwmon/hwmon0");fs::create_dir_all(&p).unwrap();
  fs::write(p.join("name"),"PRIVATE_SENTINEL").unwrap();fs::write(p.join("temp1_input"),"42000").unwrap();fs::write(p.join("serial"),"PRIVATE_SENTINEL").unwrap();
  let s=collect(&root,vec![]);fs::remove_dir_all(root).unwrap();
  assert!(s.contains("\"logical_cpus\":2"));assert!(s.contains("\"usable_memory_kib\":12345"));assert!(s.contains("temp1_input"));assert!(!s.contains("PRIVATE_SENTINEL"));
 }
}
