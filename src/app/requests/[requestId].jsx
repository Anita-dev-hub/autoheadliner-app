
export { default } from "../../routes/_authed/requests.$requestId.jsx";



// import React, { useCallback, useEffect, useState } from "react";
// import {
//   ActivityIndicator,
//   Modal,
//   Pressable,
//   ScrollView,
//   StyleSheet,
//   Text,
//   View,
// } from "react-native";
// import { useLocalSearchParams, useRouter } from "expo-router";
// import { Pencil, Trash2, ChevronDown } from "lucide-react-native";

// import { supabase } from "@/lib/supabase";
// import PageHeader from "@/components/PageHeader";
// import StatusBadge from "@/components/StatusBadge";
// import InfoRow from "@/components/InfoRow";
// import SignedImage from "@/components/SignedImage";
// import CustomButton from "@/components/CustomButton";
// import ConfirmDialog from "@/components/ConfirmDialog";
// import {
//   formatDate,
//   formatEuro,
//   pluralizeUnit,
//   STATUS_OPTIONS,
// } from "@/lib/format";
// import { useAuth } from "@/lib/AuthContext";

// const COLORS = {
//   background: "#0D0F12",
//   card: "rgba(255,255,255,0.025)",
//   border: "rgba(255,255,255,0.07)",
//   text: "#FFFFFF",
//   muted: "rgba(255,255,255,0.45)",
//   gold: "#D6A75C",
//   danger: "#E0A1A1",
// };

// function DetailSection({ children, style }) {
//   return <View style={[styles.section, style]}>{children}</View>;
// }

// function SectionLabel({ children, gold = false }) {
//   return (
//     <Text style={[styles.sectionLabel, gold && styles.goldLabel]}>
//       {children}
//     </Text>
//   );
// }

// export default function RequestDetailsPage() {
//     const params = useLocalSearchParams();
//     const requestId = Array.isArray(params.requestId)
//         ? params.requestId[0]
//         : params.requestId;
//     const router = useRouter();
//     const { user } = useAuth();

//   const [request, setRequest] = useState(null);
//   const [unitLabel, setUnitLabel] = useState("");
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   const [confirmOpen, setConfirmOpen] = useState(false);
//   const [deleting, setDeleting] = useState(false);
//   const [savingStatus, setSavingStatus] = useState(false);
//   const [statusPickerOpen, setStatusPickerOpen] = useState(false);
//   const [selectedStatus, setSelectedStatus] = useState("");

//   const isAdmin = user?.role === "admin";
//   const currentStatus = selectedStatus || request?.status || "new";

//   const isOwner = Boolean(
//     user?.id && request?.created_by_id === user.id
//   );

//   const loadRequest = useCallback(async () => {
//     if (!requestId || typeof requestId !== "string") {
//       setError("Невалиден номер на заявката.");
//       setLoading(false);
//       return;
//     }

//     setLoading(true);
//     setError("");

//     try {
//       const { data, error: requestError } = await supabase
//         .from("service_requests")
//         .select("*")
//         .eq("id", requestId)
//         .maybeSingle();

//       if (requestError) throw requestError;

//       if (!data) {
//         setRequest(null);
//         setError("Заявката не е намерена или нямате достъп до нея.");
//         return;
//       }

//       setRequest(data);
//       setSelectedStatus("");

//       if (data.service_id) {
//         const { data: service, error: serviceError } = await supabase
//           .from("services")
//           .select("unit_label")
//           .eq("id", data.service_id)
//           .maybeSingle();

//         if (serviceError) {
//           console.warn(
//             "Service unit could not be loaded:",
//             serviceError
//           );
//         }

//         setUnitLabel(service?.unit_label || "");
//       } else {
//         setUnitLabel("");
//       }
//     } catch (err) {
//       setError(
//         err?.message || "Заявката не може да бъде заредена."
//       );
//     } finally {
//       setLoading(false);
//     }
//   }, [requestId]);

//   useEffect(() => {
//     loadRequest();
//   }, [loadRequest]);

//   const handleDelete = async () => {
//     if (!request || deleting) return;

//     setDeleting(true);
//     setError("");

//     try {
//       const { error: deleteError } = await supabase
//         .from("service_requests")
//         .delete()
//         .eq("id", request.id);

//       if (deleteError) throw deleteError;

//       setConfirmOpen(false);
//       router.replace("/requests");
//     } catch (err) {
//       setError(err?.message || "Заявката не беше изтрита.");
//       setConfirmOpen(false);
//     } finally {
//       setDeleting(false);
//     }
//   };

//   const handleStatus = async () => {
//     if (!request || !isAdmin || savingStatus) return;

//     setSavingStatus(true);
//     setError("");

//     try {
//       const { data, error: updateError } = await supabase
//         .from("service_requests")
//         .update({ status: currentStatus })
//         .eq("id", request.id)
//         .select()
//         .single();

//       if (updateError) throw updateError;

//       setRequest(data);
//       setSelectedStatus("");
//     } catch (err) {
//       setError(err?.message || "Статусът не беше обновен.");
//     } finally {
//       setSavingStatus(false);
//     }
//   };

//   if (loading) {
//     return (
//       <View style={styles.container}>
//         <PageHeader title="Заявка" back />
//         <View style={styles.center}>
//           <ActivityIndicator size="large" color={COLORS.gold} />
//         </View>
//       </View>
//     );
//   }

//   if (error && !request) {
//     return (
//       <View style={styles.container}>
//         <PageHeader title="Заявка" back />
//         <View style={styles.center}>
//           <Text style={styles.errorText}>{error}</Text>
//           <CustomButton onPress={() => router.replace("/requests")}>
//             Към заявките
//           </CustomButton>
//         </View>
//       </View>
//     );
//   }

//   if (!request) return null;

//   const vehicleName = [
//     request.vehicle_make,
//     request.vehicle_model,
//   ]
//     .filter(Boolean)
//     .join(" ") || "Автомобил";

//   const hasPrice =
//     request.total_price != null || request.unit_price != null;

//   return (
//     <View style={styles.container}>
//       <PageHeader
//         title="Детайли на заявката"
//         subtitle={`#${request.id.slice(0, 6)}`}
//         back
//       />

//       <ScrollView
//         contentContainerStyle={styles.content}
//         showsVerticalScrollIndicator={false}
//       >
//         <DetailSection>
//           <View style={styles.vehicleHeader}>
//             <View style={styles.vehicleInfo}>
//               <Text style={styles.vehicleName}>{vehicleName}</Text>
//               <Text style={styles.vehicleSubtitle}>
//                 {[
//                   request.vehicle_year,
//                   request.service_name,
//                 ]
//                   .filter(Boolean)
//                   .join(" · ")}
//               </Text>
//             </View>

//             <StatusBadge status={request.status} />
//           </View>
//         </DetailSection>

//         {request.image_url ? (
//           <View style={styles.imageContainer}>
//             <SignedImage
//               uri={request.image_url}
//               alt="Снимка на автомобила"
//               fittingType="cover"
//               style={styles.requestImage}
//             />
//           </View>
//         ) : null}

//         {hasPrice ? (
//           <DetailSection style={styles.priceSection}>
//             <SectionLabel gold>Цена</SectionLabel>

//             <InfoRow
//               label={
//                 unitLabel
//                   ? `Брой ${pluralizeUnit(unitLabel)}`
//                   : "Количество"
//               }
//               value={String(Number(request.quantity) || 1)}
//             />

//             {request.unit_price != null ? (
//               <InfoRow
//                 label="Единична цена"
//                 value={
//                   unitLabel
//                     ? `${formatEuro(request.unit_price)} / ${unitLabel}`
//                     : formatEuro(request.unit_price)
//                 }
//               />
//             ) : null}

//             <InfoRow
//               label="Крайна сума"
//               value={formatEuro(
//                 request.total_price ?? request.unit_price
//               )}
//             />
//           </DetailSection>
//         ) : null}

//         <DetailSection>
//           <InfoRow
//             label="Клиент"
//             value={request.customer_name || "—"}
//           />

//           <InfoRow
//             label="Телефон"
//             value={request.customer_phone || "—"}
//           />

//           <InfoRow
//             label="Услуга"
//             value={request.service_name || "—"}
//           />

//           <InfoRow
//             label="Материал"
//             value={request.materials || "—"}
//           />

//           <InfoRow
//             label="Предпочитана дата"
//             value={formatDate(request.preferred_date)}
//           />

//           <InfoRow
//             label="Създадена"
//             value={formatDate(request.created_at)}
//           />
//         </DetailSection>

//         {request.description ? (
//           <DetailSection>
//             <SectionLabel>Описание</SectionLabel>
//             <Text style={styles.description}>
//               {request.description}
//             </Text>
//           </DetailSection>
//         ) : null}

//         {request.admin_notes ? (
//           <DetailSection style={styles.adminNote}>
//             <SectionLabel gold>
//               Бележка от работилницата
//             </SectionLabel>
//             <Text style={styles.adminNoteText}>
//               {request.admin_notes}
//             </Text>
//           </DetailSection>
//         ) : null}

//         {isAdmin ? (
//           <DetailSection>
//             <SectionLabel>Управление на статуса</SectionLabel>

//             <Pressable
//               onPress={() => setStatusPickerOpen(true)}
//               style={styles.statusPicker}
//             >
//               <Text style={styles.statusPickerText}>
//                 {STATUS_OPTIONS.find(
//                   (option) => option.value === currentStatus
//                 )?.label || currentStatus}
//               </Text>

//               <ChevronDown size={18} color={COLORS.gold} />
//             </Pressable>

//             <View style={styles.statusActions}>
//               <View style={styles.statusAction}>
//                 <CustomButton
//                   variant="outline"
//                   fullWidth
//                   onPress={() => setSelectedStatus("approved")}
//                 >
//                   Одобри
//                 </CustomButton>
//               </View>

//               <View style={styles.statusAction}>
//                 <CustomButton
//                   variant="outline"
//                   fullWidth
//                   onPress={() => setSelectedStatus("cancelled")}
//                 >
//                   Откажи
//                 </CustomButton>
//               </View>
//             </View>

//             <CustomButton
//               fullWidth
//               loading={savingStatus}
//               disabled={savingStatus}
//               onPress={handleStatus}
//             >
//               Запази статуса
//             </CustomButton>
//           </DetailSection>
//         ) : null}

//         {error ? (
//           <Text style={styles.errorText}>{error}</Text>
//         ) : null}

//         <View style={styles.bottomActions}>
//           {isOwner ? (
//             <CustomButton
//               variant="soft"
//               size="lg"
//               fullWidth
//               icon={Pencil}
//               onPress={() =>
//                 router.push(`/requests/${request.id}/edit`)
//               }
//             >
//               Редактирай заявката
//             </CustomButton>
//           ) : null}

//           {isOwner ? (
//             <CustomButton
//               variant="danger"
//               size="lg"
//               fullWidth
//               icon={Trash2}
//               onPress={() => setConfirmOpen(true)}
//             >
//               Изтрий заявката
//             </CustomButton>
//           ) : null}
//         </View>
//       </ScrollView>

//       <Modal
//         visible={statusPickerOpen}
//         transparent
//         animationType="fade"
//         onRequestClose={() => setStatusPickerOpen(false)}
//       >
//         <Pressable
//           style={styles.modalBackdrop}
//           onPress={() => setStatusPickerOpen(false)}
//         >
//           <Pressable
//             style={styles.statusModal}
//             onPress={(event) => event.stopPropagation()}
//           >
//             <Text style={styles.modalTitle}>Избери статус</Text>

//             {STATUS_OPTIONS.map((option) => (
//               <Pressable
//                 key={option.value}
//                 style={[
//                   styles.statusOption,
//                   currentStatus === option.value &&
//                     styles.selectedStatusOption,
//                 ]}
//                 onPress={() => {
//                   setSelectedStatus(option.value);
//                   setStatusPickerOpen(false);
//                 }}
//               >
//                 <Text
//                   style={[
//                     styles.statusOptionText,
//                     currentStatus === option.value &&
//                       styles.selectedStatusText,
//                   ]}
//                 >
//                   {option.label}
//                 </Text>
//               </Pressable>
//             ))}
//           </Pressable>
//         </Pressable>
//       </Modal>

//       <ConfirmDialog
//         open={confirmOpen}
//         title="Изтриване на заявката?"
//         message="Това действие е необратимо. Заявката ще бъде премахната."
//         confirmLabel="Изтрий"
//         destructive
//         loading={deleting}
//         onConfirm={handleDelete}
//         onCancel={() => {
//           if (!deleting) setConfirmOpen(false);
//         }}
//       />
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: COLORS.background,
//   },
//   content: {
//     paddingHorizontal: 20,
//     paddingTop: 16,
//     paddingBottom: 48,
//     gap: 14,
//   },
//   center: {
//     flex: 1,
//     alignItems: "center",
//     justifyContent: "center",
//     padding: 24,
//     gap: 16,
//   },
//   section: {
//     paddingHorizontal: 19,
//     paddingVertical: 15,
//     borderRadius: 24,
//     borderWidth: 1,
//     borderColor: COLORS.border,
//     backgroundColor: COLORS.card,
//   },
//   vehicleHeader: {
//     flexDirection: "row",
//     alignItems: "flex-start",
//     justifyContent: "space-between",
//     gap: 12,
//   },
//   vehicleInfo: {
//     flex: 1,
//   },
//   vehicleName: {
//     color: COLORS.text,
//     fontSize: 24,
//     fontWeight: "600",
//   },
//   vehicleSubtitle: {
//     marginTop: 5,
//     color: COLORS.muted,
//     fontSize: 11.5,
//   },
//   imageContainer: {
//     height: 208,
//     overflow: "hidden",
//     borderRadius: 24,
//     borderWidth: 1,
//     borderColor: "rgba(255,255,255,0.1)",
//   },
//   requestImage: {
//     width: "100%",
//     height: "100%",
//   },
//   priceSection: {
//     borderColor: "rgba(214,167,92,0.25)",
//     backgroundColor: "rgba(214,167,92,0.06)",
//   },
//   sectionLabel: {
//     marginBottom: 10,
//     color: "rgba(255,255,255,0.4)",
//     fontSize: 10.5,
//     letterSpacing: 1.8,
//     textTransform: "uppercase",
//   },
//   goldLabel: {
//     color: "rgba(214,167,92,0.85)",
//   },
//   description: {
//     color: "rgba(255,255,255,0.65)",
//     fontSize: 13,
//     lineHeight: 21,
//   },
//   adminNote: {
//     borderColor: "rgba(214,167,92,0.25)",
//     backgroundColor: "rgba(214,167,92,0.07)",
//   },
//   adminNoteText: {
//     color: "rgba(255,255,255,0.75)",
//     fontSize: 12.5,
//     lineHeight: 20,
//   },
//   statusPicker: {
//     minHeight: 48,
//     paddingHorizontal: 14,
//     borderRadius: 12,
//     borderWidth: 1,
//     borderColor: COLORS.border,
//     backgroundColor: "#171A1F",
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//   },
//   statusPickerText: {
//     color: COLORS.text,
//     fontSize: 13,
//   },
//   statusActions: {
//     flexDirection: "row",
//     gap: 10,
//     marginVertical: 12,
//   },
//   statusAction: {
//     flex: 1,
//   },
//   bottomActions: {
//     gap: 10,
//     marginTop: 8,
//   },
//   errorText: {
//     color: COLORS.danger,
//     fontSize: 12,
//     textAlign: "center",
//   },
//   modalBackdrop: {
//     flex: 1,
//     justifyContent: "center",
//     padding: 24,
//     backgroundColor: "rgba(0,0,0,0.7)",
//   },
//   statusModal: {
//     padding: 20,
//     borderRadius: 22,
//     borderWidth: 1,
//     borderColor: COLORS.border,
//     backgroundColor: "#1A1D22",
//   },
//   modalTitle: {
//     marginBottom: 12,
//     color: COLORS.text,
//     fontSize: 16,
//     fontWeight: "600",
//   },
//   statusOption: {
//     paddingVertical: 13,
//     paddingHorizontal: 12,
//     borderRadius: 10,
//   },
//   selectedStatusOption: {
//     backgroundColor: "rgba(214,167,92,0.12)",
//   },
//   statusOptionText: {
//     color: "rgba(255,255,255,0.75)",
//     fontSize: 13,
//   },
//   selectedStatusText: {
//     color: COLORS.gold,
//     fontWeight: "600",
//   },
// });
